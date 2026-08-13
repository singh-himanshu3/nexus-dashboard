import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { readJson, writeJson } from "../utils/storage";

const DEFAULT_TASKS = [
  { id: 1, text: "Review PRs", completed: false },
  { id: 2, text: "Update docs", completed: false },
  { id: 3, text: "Deploy to prod", completed: true },
];

const isTaskList = (value) =>
  Array.isArray(value) && value.every((t) => t && typeof t.text === "string" && t.id !== undefined);

export default function TasksWidget({ widget }) {
  const storageKey = `tasks-${widget?.instanceId}`;
  
  const [tasks, setTasks] = useState(() => readJson(storageKey, DEFAULT_TASKS, isTaskList));
  
  const [newTaskText, setNewTaskText] = useState("");
  const [saveError, setSaveError] = useState(null);

  // Commit both to state and to storage, reporting a failed write instead of
  // letting the user believe their tasks were saved.
  const commit = (next) => {
    setTasks(next);
    const saved = writeJson(storageKey, next);
    setSaveError(saved ? null : "Tasks could not be saved \u2014 they will be lost on reload");
  };

  const toggleTask = (id) => {
    commit(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    
    commit([
      ...tasks,
      { id: Date.now(), text: newTaskText.trim(), completed: false }
    ]);
    setNewTaskText("");
  };

  const deleteTask = (id) => {
    commit(tasks.filter(t => t.id !== id));
  };

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="flex flex-col h-full relative group">
      {/* Add Task Form */}
      <form onSubmit={addTask} className="mb-3 relative flex items-center">
        <input
          type="text"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="Add a task..."
          className="w-full text-sm pl-3 pr-8 py-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-none focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder-slate-400 dark:placeholder-slate-500"
        />
        <button 
          type="submit"
          className="absolute right-1.5 text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors p-0.5 bg-white dark:bg-slate-700 rounded-md shadow-sm focus:outline-none"
        >
          <Plus size={14} />
        </button>
      </form>

      {saveError && (
        <div className="mb-2 text-xs text-red-500 dark:text-red-400">{saveError}</div>
      )}

      {/* Task List */}
      <div className="space-y-2 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {tasks.length === 0 ? (
          <div className="text-sm text-slate-400 dark:text-slate-500 text-center mt-4 font-medium">All done!</div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className="flex items-start justify-between group/item">
              <label className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer flex-1 overflow-hidden pr-2">
                <input 
                  type="checkbox" 
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className="w-4 h-4 mt-0.5 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-orange-600 dark:text-orange-500 focus:ring-orange-500 dark:focus:ring-orange-500 cursor-pointer transition-colors flex-shrink-0" 
                />
                <span className={`transition-colors truncate ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'group-hover/item:text-slate-900 dark:group-hover/item:text-slate-100'}`}>
                  {task.text}
                </span>
              </label>
              
              <button 
                onClick={() => deleteTask(task.id)}
                className="text-orange-600 dark:text-orange-500 hover:text-orange-700 dark:hover:text-orange-400 opacity-0 group-hover/item:opacity-100 transition-all flex-shrink-0 focus:outline-none"
                title="Delete task"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer Stat */}
      {tasks.length > 0 && (
        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          {completedCount} completed today
        </div>
      )}
    </div>
  );
}
