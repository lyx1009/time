import React, { useState, useEffect } from 'react';
import { ViewMode, Task, Project, Status, Priority } from './types';
import { Timeline } from './components/Timeline';
import { Kanban } from './components/Kanban';
import { Button } from './components/ui/Button';
import { Modal } from './components/ui/Modal';
import { generateProjectPlan } from './services/gemini';
import { 
  Layout, 
  Plus, 
  Sparkles, 
  Calendar as CalendarIcon, 
  KanbanSquare, 
  Menu,
  ChevronLeft,
  ChevronRight,
  Search
} from 'lucide-react';
import { format, addDays } from 'date-fns';

// --- MOCK DATA ---
const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', name: 'Website Redesign', color: '#4F46E5', description: 'Q4 Overhaul' },
  { id: 'p2', name: 'Mobile App Launch', color: '#059669', description: 'iOS and Android' },
];

const INITIAL_TASKS: Task[] = [
  { id: 't1', projectId: 'p1', title: 'Design System', status: Status.DONE, priority: Priority.HIGH, startDate: format(new Date(), 'yyyy-MM-dd'), endDate: format(addDays(new Date(), 2), 'yyyy-MM-dd'), assignee: 'Alex' },
  { id: 't2', projectId: 'p1', title: 'Homepage Mockup', status: Status.IN_PROGRESS, priority: Priority.MEDIUM, startDate: format(addDays(new Date(), 1), 'yyyy-MM-dd'), endDate: format(addDays(new Date(), 4), 'yyyy-MM-dd'), assignee: 'Sam' },
  { id: 't3', projectId: 'p2', title: 'API Integration', status: Status.TODO, priority: Priority.URGENT, startDate: format(addDays(new Date(), 3), 'yyyy-MM-dd'), endDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'), assignee: 'Dev' },
];

const App: React.FC = () => {
  // --- STATE ---
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.TIMELINE);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [timelineStartDate, setTimelineStartDate] = useState(new Date());

  // Modal State
  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [isAIModalOpen, setAIModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Form State
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [aiPrompt, setAiPrompt] = useState('');

  // --- HANDLERS ---
  const handleAddTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTask: Task = {
      id: editingTask ? editingTask.id : Date.now().toString(),
      projectId: formData.get('projectId') as string,
      title: formData.get('title') as string,
      status: formData.get('status') as Status,
      priority: formData.get('priority') as Priority,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      assignee: formData.get('assignee') as string,
    };

    if (editingTask) {
      setTasks(tasks.map(t => t.id === newTask.id ? newTask : t));
    } else {
      setTasks([...tasks, newTask]);
    }
    setTaskModalOpen(false);
  };

  const handleDeleteTask = () => {
    if (editingTask) {
      setTasks(tasks.filter(t => t.id !== editingTask.id));
      setTaskModalOpen(false);
    }
  };

  const handleStatusChange = (taskId: string, newStatus: Status) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleGeneratePlan = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    
    const startStr = format(timelineStartDate, 'yyyy-MM-dd');
    const plan = await generateProjectPlan(aiPrompt, startStr);
    
    if (plan) {
      // Create new project
      const newProjectId = Date.now().toString();
      const newProject: Project = {
        id: newProjectId,
        name: plan.projectName || "AI Generated Project",
        color: '#' + Math.floor(Math.random()*16777215).toString(16),
        description: `Generated from: ${aiPrompt}`
      };
      
      // Create tasks
      let currentOffset = 0;
      const newTasks: Task[] = plan.tasks.map((t, idx) => {
        const start = addDays(timelineStartDate, currentOffset);
        const end = addDays(start, t.durationDays || 1);
        // currentOffset += Math.ceil(t.durationDays / 2); // Simple overlap logic
        
        return {
          id: `${newProjectId}-${idx}`,
          projectId: newProjectId,
          title: t.title,
          description: t.description,
          status: Status.TODO,
          priority: (t.priority as Priority) || Priority.MEDIUM,
          startDate: format(start, 'yyyy-MM-dd'),
          endDate: format(end, 'yyyy-MM-dd'),
          assignee: 'AI'
        };
      });

      setProjects([...projects, newProject]);
      setTasks([...tasks, ...newTasks]);
      setAIModalOpen(false);
      setAiPrompt('');
    } else {
      alert("Failed to generate plan. Please check your API key or try again.");
    }
    
    setIsGenerating(false);
  };

  // --- RENDER ---
  return (
    <div className="flex h-screen w-screen bg-gray-50 overflow-hidden">
      
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-0'} bg-slate-900 text-white transition-all duration-300 ease-in-out flex flex-col overflow-hidden border-r border-slate-800`}
      >
        <div className="p-4 border-b border-slate-800 flex items-center">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-lg shadow-indigo-500/30">
            <Layout className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">SmartPlan</h1>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-2">Projects</h2>
            <ul className="space-y-1">
              {projects.map(p => (
                <li key={p.id}>
                  <button className="w-full flex items-center px-2 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-md transition-colors group">
                    <span className="w-2.5 h-2.5 rounded-full mr-3 ring-2 ring-slate-800 group-hover:ring-slate-700 transition-all" style={{ backgroundColor: p.color }}></span>
                    <span className="truncate">{p.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800">
           <button 
             onClick={() => setAIModalOpen(true)}
             className="w-full flex items-center justify-center px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-indigo-900/50 transition-all hover:scale-[1.02]"
           >
             <Sparkles className="w-4 h-4 mr-2" />
             AI Assistant
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="text-gray-500 hover:bg-gray-100 p-2 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-gray-200"></div>
            <div className="flex bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setViewMode(ViewMode.TIMELINE)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all flex items-center ${viewMode === ViewMode.TIMELINE ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                <CalendarIcon className="w-4 h-4 mr-2" />
                Timeline
              </button>
              <button 
                onClick={() => setViewMode(ViewMode.KANBAN)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all flex items-center ${viewMode === ViewMode.KANBAN ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
              >
                <KanbanSquare className="w-4 h-4 mr-2" />
                Board
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
             {viewMode === ViewMode.TIMELINE && (
               <div className="flex items-center bg-white border border-gray-200 rounded-lg shadow-sm mr-2">
                 <button onClick={() => setTimelineStartDate(addDays(timelineStartDate, -7))} className="p-1.5 hover:bg-gray-50 border-r border-gray-200 text-gray-500"><ChevronLeft className="w-4 h-4"/></button>
                 <button onClick={() => setTimelineStartDate(new Date())} className="px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50">Today</button>
                 <button onClick={() => setTimelineStartDate(addDays(timelineStartDate, 7))} className="p-1.5 hover:bg-gray-50 border-l border-gray-200 text-gray-500"><ChevronRight className="w-4 h-4"/></button>
               </div>
             )}
            <Button onClick={handleAddTask} icon={<Plus className="w-4 h-4" />}>
              New Task
            </Button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 p-6 overflow-hidden relative">
          {viewMode === ViewMode.TIMELINE ? (
            <Timeline 
              tasks={tasks}
              projects={projects}
              startDate={timelineStartDate}
              daysToShow={14}
              onTaskClick={handleEditTask}
            />
          ) : (
            <Kanban 
              tasks={tasks}
              onTaskClick={handleEditTask}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>
      </main>

      {/* --- MODALS --- */}

      {/* Task Modal */}
      <Modal 
        isOpen={isTaskModalOpen} 
        onClose={() => setTaskModalOpen(false)} 
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
            <input 
              name="title" 
              defaultValue={editingTask?.title} 
              required
              className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g. Redesign Homepage"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
              <select 
                name="projectId" 
                defaultValue={editingTask?.projectId || projects[0]?.id}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
              <input 
                name="assignee" 
                defaultValue={editingTask?.assignee} 
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select 
                name="status" 
                defaultValue={editingTask?.status || Status.TODO}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select 
                name="priority" 
                defaultValue={editingTask?.priority || Priority.MEDIUM}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input 
                type="date"
                name="startDate" 
                defaultValue={editingTask?.startDate || format(new Date(), 'yyyy-MM-dd')}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input 
                type="date"
                name="endDate" 
                defaultValue={editingTask?.endDate || format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-between items-center border-t border-gray-100 mt-6">
             {editingTask ? (
               <button 
                 type="button" 
                 onClick={handleDeleteTask}
                 className="text-red-600 text-sm hover:underline"
               >
                 Delete Task
               </button>
             ) : <div></div>}
            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={() => setTaskModalOpen(false)}>Cancel</Button>
              <Button type="submit">Save Task</Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* AI Modal */}
      <Modal
        isOpen={isAIModalOpen}
        onClose={() => setAIModalOpen(false)}
        title="AI Project Planner"
      >
        <div className="space-y-4">
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
             <div className="flex items-start">
               <Sparkles className="w-5 h-5 text-indigo-600 mt-0.5 mr-3 flex-shrink-0" />
               <p className="text-sm text-indigo-900">
                 Describe your goal (e.g., "Plan a marketing launch for a coffee shop" or "Build a personal portfolio website in 2 weeks"). AI will break it down into actionable tasks.
               </p>
             </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">What's your goal?</label>
            <textarea
              className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 min-h-[100px]"
              placeholder="Enter your project goal here..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button 
              onClick={handleGeneratePlan} 
              isLoading={isGenerating}
              disabled={!aiPrompt.trim()}
              icon={<Sparkles className="w-4 h-4"/>}
            >
              Generate Plan
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default App;