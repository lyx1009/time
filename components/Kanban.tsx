import React from 'react';
import { Task, Status, Priority } from '../types';
import { format } from 'date-fns';
import { Clock, CheckCircle2, Circle, XCircle, MoreHorizontal } from 'lucide-react';

interface KanbanProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: Status) => void;
}

const COLUMNS: { id: Status; label: string; icon: React.ReactNode; color: string }[] = [
  { id: Status.TODO, label: 'To Do', icon: <Circle className="w-4 h-4" />, color: 'bg-slate-100 text-slate-700' },
  { id: Status.IN_PROGRESS, label: 'In Progress', icon: <Clock className="w-4 h-4" />, color: 'bg-blue-50 text-blue-700' },
  { id: Status.BLOCKED, label: 'Blocked', icon: <XCircle className="w-4 h-4" />, color: 'bg-red-50 text-red-700' },
  { id: Status.DONE, label: 'Done', icon: <CheckCircle2 className="w-4 h-4" />, color: 'bg-emerald-50 text-emerald-700' },
];

export const Kanban: React.FC<KanbanProps> = ({ tasks, onTaskClick, onStatusChange }) => {
  
  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case Priority.URGENT: return 'text-red-600 bg-red-50 border-red-100';
      case Priority.HIGH: return 'text-orange-600 bg-orange-50 border-orange-100';
      case Priority.MEDIUM: return 'text-blue-600 bg-blue-50 border-blue-100';
      default: return 'text-gray-600 bg-gray-50 border-gray-100';
    }
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onStatusChange(taskId, status);
    }
  };

  return (
    <div className="flex h-full overflow-x-auto gap-4 pb-2">
      {COLUMNS.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id);
        
        return (
          <div 
            key={col.id} 
            className="flex-shrink-0 w-80 flex flex-col bg-gray-100/50 rounded-xl border border-gray-200"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className={`p-3 flex items-center justify-between font-semibold text-sm rounded-t-xl border-b border-gray-200 bg-white`}>
              <div className={`flex items-center gap-2 px-2 py-1 rounded-md ${col.color}`}>
                {col.icon}
                <span>{col.label}</span>
                <span className="bg-white/50 px-1.5 rounded-full text-xs">{colTasks.length}</span>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-2 overflow-y-auto space-y-2">
              {colTasks.map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  onClick={() => onTaskClick(task)}
                  className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    {task.assignee && (
                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                        {task.assignee.charAt(0)}
                      </div>
                    )}
                  </div>
                  
                  <h4 className="text-sm font-medium text-gray-800 mb-1 leading-snug">{task.title}</h4>
                  
                  <div className="flex items-center justify-between text-xs text-gray-400 mt-3 pt-2 border-t border-gray-50">
                    <div className="flex items-center">
                       <Clock className="w-3 h-3 mr-1" />
                       {format(new Date(task.endDate), 'MMM dd')}
                    </div>
                  </div>
                </div>
              ))}
              {colTasks.length === 0 && (
                 <div className="h-24 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                    Drop tasks here
                 </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};