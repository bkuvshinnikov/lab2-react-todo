import type { CategoryFilter, SortBy, TaskFilter } from '@/types/task'

interface TodoControlsProps {
  search: string
  setSearch: (value: string) => void
  categoryFilter: CategoryFilter
  setCategoryFilter: (value: CategoryFilter) => void
  sortBy: SortBy
  setSortBy: (value: SortBy) => void
  filter: TaskFilter
  setFilter: (value: TaskFilter) => void
  hasCompleted: boolean
  clearCompleted: () => void
  categories: string[]
}

function TodoControls({
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  sortBy,
  setSortBy,
  filter,
  setFilter,
  hasCompleted,
  clearCompleted,
  categories,
}: TodoControlsProps) {
  return (
    <>
      <div className="controls">
        <input
          className="search-input"
          type="text"
          aria-label="Search tasks"
          placeholder="Search tasks..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          className="category-filter"
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value as CategoryFilter)
          }
        >
          <option value="all">All categories</option>
          {categories.map(item => <option key={item} value={item}>{item}</option>)}
        </select>

        <select
          className="sort-select"
          aria-label="Sort tasks"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as SortBy)}
        >
          <option value="default">
            Default order
          </option>

          <option value="newest">
            Newest first
          </option>

          <option value="oldest">
            Oldest first
          </option>

          <option value="priority-high">
            Priority: High to Low
          </option>

          <option value="priority-low">
            Priority: Low to High
          </option>

          <option value="due-date">
            Due date
          </option>
        </select>
      </div>

      <div className="filter-row">
        <div className="filters" role="group" aria-label="Filter tasks by status">
          <button
            className={
              filter === 'all'
                ? 'active-filter'
                : ''
            }
            aria-pressed={filter === 'all'}
            type="button"
            onClick={() => setFilter('all')}
          >
            All
          </button>

          <button
            className={
              filter === 'active'
                ? 'active-filter'
                : ''
            }
            aria-pressed={filter === 'active'}
            type="button"
            onClick={() => setFilter('active')}
          >
            Active
          </button>

          <button
            className={
              filter === 'completed'
                ? 'active-filter'
                : ''
            }
            aria-pressed={filter === 'completed'}
            type="button"
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        {hasCompleted && (
          <button
            className="clear-button"
            type="button"
            onClick={clearCompleted}
          >
            Clear completed
          </button>
        )}
      </div>
    </>
  )
}

export default TodoControls
