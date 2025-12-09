import React, { useMemo } from 'react';
import { Task, Project, Status } from '../types';
import { format, eachDayOfInterval, addDays, startOfDay, differenceInDays, isSameDay, isWeekend } from 'date-fns';
import { Calendar, AlertCircle } from 'lucide-react';

interface TimelineProps {
  tasks: Task[];
  projects: Project[];
  startDate: Date;
  daysToShow: number;
  onTaskClick: (task: Task) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ 
  tasks, 
  projects, 
  startDate, 
  daysToShow,
  onTaskClick
}) => {
  const CELL_WIDTH = 50;
  const HEADER_HEIGHT = 50;
  const ROW_HEIGHT = 60;

  const timelineEndDate = addDays(startDate, daysToShow);
  const days = eachDayOfInterval({ start: startDate, end: timelineEndDate });

  const getStatusColor = (status: Status) => {
    switch(status) {
      case Status.DONE: return 'bg-emerald-500 border-emerald-600';
      case Status.IN_PROGRESS: return 'bg-blue-500 border-blue-600';
      case Status.BLOCKED: return 'bg-red-500 border-red-600';
      default: return 'bg-slate-400 border-slate-500';
    }
  };

  const projectTasks = useMemo(() => {
    return projects.map(project => ({
      project,
      tasks: tasks.filter(t => t.projectId === project.id).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    }));
  }, [projects, tasks]);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header Controls */}
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <div className="flex items-center text-sm font-medium text-gray-700">
          <Calendar className="w-4 h-4 mr-2" />
          <span>{format(startDate, 'MMM dd')} - {format(timelineEndDate, 'MMM dd, yyyy')}</span>
        </div>
      </div>

      {/* Gantt Chart Container */}
      <div className="flex-1 overflow-auto timeline-scroll relative">
        <div style={{ minWidth: `${days.length * CELL_WIDTH + 200}px` }}>
          
          {/* Calendar Header */}
          <div className="sticky top-0 z-20 flex bg-white border-b border-gray-200" style={{ height: HEADER_HEIGHT }}>
            <div className="w-48 flex-shrink-0 sticky left-0 z-30 bg-white border-r border-gray-200 p-3 font-semibold text-gray-700 flex items-center shadow-sm">
              Project / Task
            </div>
            <div className="flex">
              {days.map((day, i) => (
                <div 
                  key={i} 
                  className={`flex-shrink-0 border-r border-gray-100 flex flex-col justify-center items-center text-xs ${isWeekend(day) ? 'bg-gray-50' : 'bg-white'}`}
                  style={{ width: CELL_WIDTH }}
                >
                  <span className="font-bold text-gray-800">{format(day, 'dd')}</span>
                  <span className="text-gray-400">{format(day, 'EEEEE')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline Body */}
          <div className="relative">
            {/* Grid Background */}
            <div className="absolute inset-0 flex pointer-events-none pl-48">
              {days.map((day, i) => (
                <div 
                  key={i} 
                  className={`flex-shrink-0 h-full border-r border-gray-100 ${isSameDay(day, new Date()) ? 'bg-indigo-50/50' : isWeekend(day) ? 'bg-gray-50/50' : ''}`}
                  style={{ width: CELL_WIDTH }}
                />
              ))}
              {/* Today Marker */}
              {days.some(d => isSameDay(d, new Date())) && (
                <div 
                  className="absolute top-0 bottom-0 border-l-2 border-indigo-500 z-10"
                  style={{ 
                    left: `${differenceInDays(new Date(), startDate) * CELL_WIDTH + 48 + (CELL_WIDTH/2)}px` 
                  }}
                />
              )}
            </div>

            {/* Project Rows */}
            {projectTasks.map(({ project, tasks }) => (
              <React.Fragment key={project.id}>
                {/* Project Header Row */}
                <div className="flex items-center h-10 bg-gray-50 border-b border-gray-100 sticky left-0 w-full z-10">
                   <div className="w-48 flex-shrink-0 sticky left-0 bg-gray-50 border-r border-gray-200 px-4 flex items-center font-semibold text-gray-700 text-sm">
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: project.color }}></div>
                      {project.name}
                   </div>
                   <div className="flex-1"></div>
                </div>

                {/* Task Rows */}
                {tasks.map(task => {
                  const taskStart = new Date(task.startDate);
                  const taskEnd = new Date(task.endDate);
                  const offsetDays = differenceInDays(taskStart, startDate);
                  const duration = differenceInDays(taskEnd, taskStart) + 1;
                  
                  // Don't render if completely out of view
                  if (offsetDays + duration < 0 || offsetDays > daysToShow) return null;

                  return (
                    <div key={task.id} className="flex relative hover:bg-gray-50/50 transition-colors" style={{ height: ROW_HEIGHT }}>
                      {/* Task Label Column */}
                      <div className="w-48 flex-shrink-0 sticky left-0 z-10 bg-white/95 border-r border-gray-200 px-4 flex flex-col justify-center border-b border-gray-100">
                        <div className="text-sm font-medium text-gray-700 truncate">{task.title}</div>
                        <div className="text-xs text-gray-400 flex items-center mt-1">
                          {task.assignee || 'Unassigned'}
                        </div>
                      </div>

                      {/* Task Bar Area */}
                      <div className="flex-1 relative border-b border-gray-100">
                        <div
                          onClick={() => onTaskClick(task)}
                          className={`absolute top-3 h-8 rounded-md shadow-sm border cursor-pointer hover:shadow-md transition-all group overflow-hidden ${getStatusColor(task.status)}`}
                          style={{
                            left: `${Math.max(0, offsetDays) * CELL_WIDTH}px`,
                            width: `${duration * CELL_WIDTH}px`,
                            opacity: taskStart < startDate ? 0.5 : 1
                          }}
                        >
                           <div className="h-full w-full flex items-center px-2">
                             <span className="text-xs font-medium text-white truncate drop-shadow-sm">{task.title}</span>
                           </div>
                           
                           {/* Tooltip on Hover */}
                           <div className="absolute opacity-0 group-hover:opacity-100 -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded py-1 px-2 pointer-events-none whitespace-nowrap z-50">
                              {format(taskStart, 'MMM dd')} - {format(taskEnd, 'MMM dd')}
                           </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
            
            {projectTasks.length === 0 && (
              <div className="h-48 flex items-center justify-center text-gray-400">
                <AlertCircle className="w-5 h-5 mr-2" />
                No projects or tasks found. Create one to get started.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};