import type { Task, Priority, Category } from '@/types/task'

interface TodoItemProps {
  todo: Task
  editingId: string | null
  editingText: string
  setEditingText: (value: string) => void
  editingPriority: Priority
  setEditingPriority: (value: Priority) => void
  editingCategory: Category
  setEditingCategory: (value: Category) => void
  editingDueDate: string
  setEditingDueDate: (value: string) => void
  toggleTodo: (id: string) => void
  startEditing: (todo: Task) => void
  saveEdit: (id: string) => void
  cancelEdit: () => void
  deleteTodo: (id: string) => void
  isOverdue: (todo: Task) => boolean
  categories: string[]
}

function TodoItem({
  todo,
  editingId,
  editingText,
  setEditingText,
  editingPriority,
  setEditingPriority,
  editingCategory,
  setEditingCategory,
  editingDueDate,
  setEditingDueDate,
  toggleTodo,
  startEditing,
  saveEdit,
  cancelEdit,
  deleteTodo,
  isOverdue,
  categories,
}: TodoItemProps) {
  return (
    <li className={isOverdue(todo) ? 'overdue-task' : ''}>
      <input
        type="checkbox"
        aria-label={`${todo.completed ? 'Reopen' : 'Complete'} ${todo.text}`}
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
      />

      {editingId === todo.id ? (
        <>
          <input
            className="edit-input"
            type="text"
            value={editingText}
            onChange={(event) => setEditingText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                saveEdit(todo.id)
              }

              if (event.key === 'Escape') {
                cancelEdit()
              }
            }}
          />

          <select
            className="edit-priority"
            value={editingPriority}
            onChange={(event) =>
              setEditingPriority(event.target.value as Priority)
            }
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            className="edit-category"
            value={editingCategory}
            onChange={(event) =>
              setEditingCategory(event.target.value as Category)
            }
          >
            {categories.map(item => <option key={item} value={item}>{item}</option>)}
          </select>

          <input
            className="edit-date"
            type="date"
            value={editingDueDate}
            onChange={(event) =>
              setEditingDueDate(event.target.value)
            }
          />

          <button
            className="save-button"
            type="button"
            onClick={() => saveEdit(todo.id)}
          >
            Save
          </button>

          <button
            className="cancel-button"
            type="button"
            onClick={cancelEdit}
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <div className="task-content">
            <span className={todo.completed ? 'completed' : ''}>
              {todo.text}
            </span>

            <div className="task-meta">
              <span
                className={`category ${todo.category || 'work'}`}
              >
                {todo.category || 'work'}
              </span>

              {todo.dueDate && (
                <span className="due-date">
                  Due {new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(`${todo.dueDate}T00:00:00`))}
                </span>
              )}

              {isOverdue(todo) && (
                <span className="overdue-label">
                  Overdue
                </span>
              )}
            </div>
          </div>

          <span
            className={`priority ${todo.priority || 'medium'}`}
          >
            {todo.priority || 'medium'}
          </span>

          <button
            className="edit-button"
            type="button"
            aria-label={`Edit ${todo.text}`}
            onClick={() => startEditing(todo)}
          >
            Edit
          </button>

          <button
            className="delete-button"
            type="button"
            aria-label={`Delete ${todo.text}`}
            onClick={() => deleteTodo(todo.id)}
          >
            Delete
          </button>
        </>
      )}
    </li>
  )
}

export default TodoItem
