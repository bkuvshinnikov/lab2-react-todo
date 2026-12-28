'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import TodoForm from './TodoForm'
import TodoItem from './TodoItem'
import TodoControls from './TodoControls'
import TodoStats from './TodoStats'
import HolidayCalendar from './HolidayCalendar'
import { getBrowserPreference, PREFERENCES_CHANGED_EVENT, setBrowserPreference } from '@/lib/browser-preferences'

import type { Task, Priority, Category, TaskFilter, CategoryFilter, SortBy, Theme } from '@/types/task'

function TaskManager({ user }: { user: { name: string; email: string } }) {
  const router = useRouter()
  const [task, setTask] = useState('')
  const [taskError, setTaskError] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState<Category>('work')
  const [dueDate, setDueDate] = useState('')

  const [filter, setFilter] = useState<TaskFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('default')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState('')
  const [editingPriority, setEditingPriority] = useState<Priority>('medium')
  const [editingCategory, setEditingCategory] = useState<Category>('work')
  const [editingDueDate, setEditingDueDate] = useState('')

  const [theme, setTheme] = useState<Theme>('light')
  const [todos, setTodos] = useState<Task[]>([])
  const [categories, setCategories] = useState<Category[]>(['work', 'study', 'personal'])
  const [newCategory, setNewCategory] = useState('')
  const [activeTab, setActiveTab] = useState<'tasks' | 'categories' | 'holidays'>('tasks')
  const [editingCategoryName, setEditingCategoryName] = useState<string | null>(null)
  const [editingCategoryValue, setEditingCategoryValue] = useState('')

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const savedTheme = getBrowserPreference('theme')
      setTheme(savedTheme === 'dark' ? 'dark' : 'light')
      fetch('/api/tasks', { cache: 'no-store' }).then(response => response.ok ? response.json() : Promise.reject(new Error('Could not load tasks.'))).then(data => setTodos(data.tasks)).catch(error => console.warn(error))
      fetch('/api/categories', { cache: 'no-store' }).then(response => response.ok ? response.json() : Promise.reject(new Error('Could not load categories.'))).then(data => setCategories(data.categories)).catch(error => console.warn(error))
    } catch (error) {
      console.warn('Could not load saved tasks or theme.', error)
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  useEffect(() => {
    setBrowserPreference('theme', theme)
  }, [theme])

  useEffect(() => {
    const saveCurrentTheme = () => setBrowserPreference('theme', theme)
    window.addEventListener(PREFERENCES_CHANGED_EVENT, saveCurrentTheme)
    return () => window.removeEventListener(PREFERENCES_CHANGED_EVENT, saveCurrentTheme)
  }, [theme])

  const addTodo = async () => {
    if (task.trim() === '') {
      setTaskError('Enter a task name to add it.')
      return
    }

    setTaskError('')
    try {
      const response = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: task, priority, category, dueDate }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setTaskError(data.error || 'The task could not be added. Please try again.')
        return
      }
      setTodos(current => [data.task, ...current])
      setTask('')
      setPriority('medium')
      setCategory('work')
      setDueDate('')
    } catch {
      setTaskError('You appear to be offline. Check your connection and try again.')
    }
  }

  const addCategory = async () => {
    const name = newCategory.trim().toLowerCase(); if (!name) return
    const response = await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) })
    if (!response.ok) return
    const data = await response.json(); setCategories(current => [...current, data.category]); setCategory(data.category); setNewCategory('')
  }

  const deleteCategory = async (name: string) => {
    if ((await fetch(`/api/categories/${encodeURIComponent(name)}`, { method: 'DELETE' })).ok) {
      setCategories(current => current.filter(item => item !== name)); if (category === name) setCategory('work')
    }
  }

  const renameCategory = async (oldName: string) => {
    const newName = editingCategoryValue.trim().toLowerCase(); if (!newName) return
    const response = await fetch(`/api/categories/${encodeURIComponent(oldName)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName }) })
    if (response.ok) { setCategories(current => current.map(item => item === oldName ? newName : item)); setTodos(current => current.map(todo => todo.category === oldName ? { ...todo, category: newName } : todo)); if (category === oldName) setCategory(newName); setEditingCategoryName(null) }
  }


  const deleteTodo = async (id: string) => {
    if ((await fetch(`/api/tasks/${id}`, { method: 'DELETE' })).ok) setTodos(current => current.filter(todo => todo.id !== id))
  }

  const toggleTodo = async (id: string) => {
    const todo = todos.find(item => item.id === id); if (!todo) return
    const response = await fetch(`/api/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completed: !todo.completed }) })
    if (response.ok) setTodos(current => current.map(item => item.id === id ? { ...item, completed: !item.completed } : item))
  }

  const startEditing = (todo: Task) => {
    setEditingId(todo.id)
    setEditingText(todo.text)
    setEditingPriority(todo.priority || 'medium')
    setEditingCategory(todo.category || 'work')
    setEditingDueDate(todo.dueDate || '')
  }

  const saveEdit = async (id: string) => {
    if (editingText.trim() === '') {
      return
    }

    const response = await fetch(`/api/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: editingText, priority: editingPriority, category: editingCategory, dueDate: editingDueDate }) })
    if (response.ok) setTodos(current => current.map(todo => todo.id === id ? { ...todo, text: editingText.trim(), priority: editingPriority, category: editingCategory, dueDate: editingDueDate } : todo))

    cancelEdit()
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingText('')
    setEditingPriority('medium')
    setEditingCategory('work')
    setEditingDueDate('')
  }

  const clearCompleted = async () => {
    const response = await fetch('/api/tasks', { method: 'DELETE' })
    if (response.ok) setTodos(current => current.filter(todo => !todo.completed))
  }

  const isOverdue = (todo: Task) => {
    if (!todo.dueDate || todo.completed) {
      return false
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const deadline = new Date(`${todo.dueDate}T00:00:00`)

    return deadline < today
  }

  const getPriorityValue = (priorityValue: Priority) => {
    if (priorityValue === 'high') return 3
    if (priorityValue === 'medium') return 2
    return 1
  }

  let visibleTodos = todos.filter(todo => {
    if (filter === 'active' && todo.completed) {
      return false
    }

    if (filter === 'completed' && !todo.completed) {
      return false
    }

    if (
      categoryFilter !== 'all' &&
      (todo.category || 'work') !== categoryFilter
    ) {
      return false
    }

    return todo.text
      .toLowerCase()
      .includes(search.toLowerCase())
  })

  visibleTodos = [...visibleTodos].sort((a, b) => {
    if (sortBy === 'priority-high') {
      return (
        getPriorityValue(b.priority || 'medium') -
        getPriorityValue(a.priority || 'medium')
      )
    }

    if (sortBy === 'priority-low') {
      return (
        getPriorityValue(a.priority || 'medium') -
        getPriorityValue(b.priority || 'medium')
      )
    }

    if (sortBy === 'due-date') {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1

      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    }

    if (sortBy === 'newest') {
      return (b.createdAt || '').localeCompare(a.createdAt || '')
    }

    if (sortBy === 'oldest') {
      return (a.createdAt || '').localeCompare(b.createdAt || '')
    }

    return 0
  })

  return (
    <div className={`app-container ${theme}`}>
      <main className="todo-app">
        <header className="header">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">✓</div>

            <div>
              <span className="eyebrow">
                YOUR WORKSPACE
              </span>

              <h1>Task Manager</h1>

              <p className="subtitle">
                A clear view of what needs your attention.
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              className="theme-button"
              type="button"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <span className="theme-icon">{theme === 'light' ? '☾' : '☀'}</span>
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
            <span className="user-name">{user.name}</span>
            <button className="logout-button" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh() }}>Log out</button>
          </div>
        </header>

        {activeTab === 'tasks' && <section className="dashboard-section" aria-label="Task overview"><TodoStats todos={todos} /></section>}

        {activeTab === 'tasks' && <section className="glass-panel create-section" aria-labelledby="add-task-heading">
          <div className="section-heading">
            <div>
              <span className="section-kicker">QUICK ADD</span>
              <h2 id="add-task-heading">Add a task</h2>
            </div>

            <span className="keyboard-hint">
              Press Enter to add
            </span>
          </div>

          <TodoForm
            task={task}
            setTask={setTask}
            priority={priority}
            setPriority={setPriority}
            category={category}
            setCategory={setCategory}
            dueDate={dueDate}
            setDueDate={setDueDate}
            addTodo={addTodo}
            categories={categories}
          />
          {taskError && <p className="form-error" role="alert">{taskError}</p>}
        </section>}

        <section className="glass-panel controls-panel" aria-labelledby="workspace-panel-heading">
          <h2 className="sr-only" id="workspace-panel-heading">Workspace</h2>
          <div className="section-heading">
            <div>
              <span className="section-kicker">WORKSPACE</span>
              <div className="workspace-tabs" role="group" aria-label="Workspace view"><button type="button" aria-pressed={activeTab === 'tasks'} className={activeTab === 'tasks' ? 'active-tab' : ''} onClick={() => setActiveTab('tasks')}>Your tasks</button><button type="button" aria-pressed={activeTab === 'categories'} className={activeTab === 'categories' ? 'active-tab' : ''} onClick={() => setActiveTab('categories')}>Categories</button><button type="button" aria-pressed={activeTab === 'holidays'} className={activeTab === 'holidays' ? 'active-tab' : ''} onClick={() => setActiveTab('holidays')}>Holidays</button></div>
            </div>

            {activeTab === 'tasks' && <span className="task-count" aria-live="polite">{visibleTodos.length} {visibleTodos.length === 1 ? 'task' : 'tasks'}</span>}
          </div>

          {activeTab === 'tasks' && <TodoControls
            search={search}
            setSearch={setSearch}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            filter={filter}
            setFilter={setFilter}
            hasCompleted={todos.some(todo => todo.completed)}
            clearCompleted={clearCompleted}
            categories={categories}
          />}
          {activeTab === 'categories' && <div className="inline-category-manager"><div className="category-create"><input aria-label="New category name" value={newCategory} maxLength={40} placeholder="Category name" onChange={event => setNewCategory(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') addCategory() }} /><button type="button" onClick={addCategory}>Add category</button></div><div className="category-list">{categories.map(item => <span className="category-manager-item" key={item}>{editingCategoryName === item ? <input aria-label={`Rename ${item} category`} className="category-edit-input" value={editingCategoryValue} maxLength={40} onChange={event => setEditingCategoryValue(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') renameCategory(item); if (event.key === 'Escape') setEditingCategoryName(null) }} autoFocus /> : <span>{item}</span>}<span className="category-actions"><button className="edit-button" type="button" aria-label={`Edit ${item} category`} onClick={() => { setEditingCategoryName(item); setEditingCategoryValue(item) }}>Edit</button><button className="delete-button" type="button" onClick={() => deleteCategory(item)} aria-label={`Delete ${item} category`}>Delete</button></span></span>)}</div></div>}
        </section>

        {activeTab === 'holidays' && <HolidayCalendar />}

        {activeTab === 'tasks' && <section className="tasks-section" aria-labelledby="tasks-heading">
          <h2 className="sr-only" id="tasks-heading">Your tasks</h2>
          <ul>
            {visibleTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                editingId={editingId}
                editingText={editingText}
                setEditingText={setEditingText}
                editingPriority={editingPriority}
                setEditingPriority={setEditingPriority}
                editingCategory={editingCategory}
                setEditingCategory={setEditingCategory}
                editingDueDate={editingDueDate}
                setEditingDueDate={setEditingDueDate}
                toggleTodo={toggleTodo}
                startEditing={startEditing}
                saveEdit={saveEdit}
                cancelEdit={cancelEdit}
                deleteTodo={deleteTodo}
                isOverdue={isOverdue}
                categories={categories}
              />
            ))}
          </ul>

          {visibleTodos.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">✓</div>

              <h3>{todos.length === 0 ? 'Your list is clear' : 'No tasks match these filters'}</h3>

              <p>
                {todos.length === 0 ? 'Add a task above when something comes to mind.' : 'Try another search or status filter.'}
              </p>
            </div>
          )}
        </section>}

        <footer className="footer">
          <span>Task Manager</span>
          <span>•</span>
          <span>Local-first productivity</span>
        </footer>
      </main>
    </div>
  )
}

export default TaskManager
