import React, { useState, useEffect } from 'react';
import './App.css';

const DEFAULT_TASKS = [
  {
    id: 1,
    text: 'Review morning emails and plan top 3 priorities',
    category: 'Work',
    priority: 'High',
    dueDate: '2026-12-02T09:30',
    completed: true,
  },
  {
    id: 2,
    text: '30-minute brisk walk or stretching session',
    category: 'Health',
    priority: 'Medium',
    dueDate: '2026-12-02T17:30',
    completed: false,
  },
  {
    id: 3,
    text: 'Pick up groceries for dinner',
    category: 'Errands',
    priority: 'Low',
    dueDate: '2026-12-02T19:00',
    completed: false,
  },
];

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

export default function App() {
  // 1. State & localStorage Persistence
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('dailyflow_tasks');
    return saved ? JSON.parse(saved) : DEFAULT_TASKS;
  });

  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('dailyflow_theme') === 'dark';
  });

  // Form States
  const [text, setText] = useState('');
  const [category, setCategory] = useState('Personal');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');

  // Filter & Sort States
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Inline Edit States
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    localStorage.setItem('dailyflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('dailyflow_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // 2. CRUD Handlers
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const newTask = {
      id: Date.now(),
      text: text.trim(),
      category,
      priority,
      dueDate,
      completed: false,
    };

    setTasks([newTask, ...tasks]);
    setText('');
    setDueDate('');
  };

  const toggleComplete = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const clearCompleted = () => {
    setTasks(tasks.filter((task) => !task.completed));
  };

  const startEditing = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, text: editText.trim() } : task
      )
    );
    setEditingId(null);
  };

  // 3. Derived Progress, Filtering & Sorting
  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent =
    tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  const filteredTasks = tasks
    .filter((task) => {
      if (filterStatus === 'Active') return !task.completed;
      if (filterStatus === 'Completed') return task.completed;
      return true;
    })
    .filter((task) => {
      if (filterCategory === 'All') return true;
      return task.category === filterCategory;
    })
    .filter((task) =>
      task.text.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'priority') {
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return b.id - a.id; // newest first
    });

  return (
    <div className={`app-wrapper ${isDark ? 'dark-theme' : ''}`}>
      <div className="todo-container">
        {/* Header */}
        <header className="app-header">
          <div>
            <h1>DailyFlow</h1>
            <p className="subtitle">Organize your day, one task at a time</p>
          </div>
          <button
            className="theme-toggle"
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle theme"
          >
            {isDark ? '☀️ Light' : '🌙 Dark'}
          </button>
        </header>

        {/* Progress Bar */}
        <section className="progress-card">
          <div className="progress-header">
            <span>Daily Progress</span>
            <span>
              {completedCount} of {tasks.length} completed ({progressPercent}%)
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </section>

        {/* Add Task Form */}
        <form className="task-form" onSubmit={handleAddTask}>
          <div className="input-row">
            <input
              type="text"
              className="task-input"
              placeholder="What needs to be done today?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              + Add Task
            </button>
          </div>

          <div className="options-row">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="select-control"
            >
              <option value="Personal">Personal</option>
              <option value="Work">Work</option>
              <option value="Errands">Errands</option>
              <option value="Health">Health</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="select-control"
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>

            <input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="date-control"
            />
          </div>
        </form>

        {/* Search & Filters */}
        <section className="controls-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="filter-group">
            <div className="status-tabs">
              {['All', 'Active', 'Completed'].map((status) => (
                <button
                  key={status}
                  className={`tab-btn ${filterStatus === status ? 'active' : ''}`}
                  onClick={() => setFilterStatus(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="select-control small"
            >
              <option value="All">All Categories</option>
              <option value="Personal">Personal</option>
              <option value="Work">Work</option>
              <option value="Errands">Errands</option>
              <option value="Health">Health</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="select-control small"
            >
              <option value="newest">Sort: Newest</option>
              <option value="priority">Sort: Priority</option>
              <option value="dueDate">Sort: Due Date</option>
            </select>
          </div>
        </section>

        {/* Task List */}
        <ul className="task-list">
          {filteredTasks.length === 0 ? (
            <li className="empty-state">No tasks match your current filters.</li>
          ) : (
            filteredTasks.map((task) => (
              <li
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''}`}
              >
                <div className="task-left">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.id)}
                    className="task-checkbox"
                  />

                  {editingId === task.id ? (
                    <input
                      type="text"
                      className="edit-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit(task.id)}
                      autoFocus
                    />
                  ) : (
                    <div className="task-details">
                      <span className="task-text">{task.text}</span>
                      <div className="task-meta">
                        <span className="badge category">{task.category}</span>
                        <span
                          className={`badge priority-${task.priority.toLowerCase()}`}
                        >
                          {task.priority}
                        </span>
                        {task.dueDate && (
                          <span className="due-date">
                            🕒 {new Date(task.dueDate).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="task-actions">
                  {editingId === task.id ? (
                    <button
                      onClick={() => saveEdit(task.id)}
                      className="action-btn save"
                    >
                      Save
                    </button>
                  ) : (
                    <button
                      onClick={() => startEditing(task)}
                      className="action-btn edit"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="action-btn delete"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>

        {/* Footer */}
        {completedCount > 0 && (
          <footer className="app-footer">
            <button onClick={clearCompleted} className="btn-clear">
              Clear Completed ({completedCount})
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}