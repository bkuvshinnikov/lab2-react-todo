# Tasks and categories API

All endpoints require a valid `task_manager_session` cookie and operate only on the current user's data.

- `GET /api/tasks` lists tasks.
- `POST /api/tasks` creates a task with `text`, `priority`, `category`, and `dueDate`.
- `PATCH /api/tasks/:id` updates text, completion, priority, category, or due date.
- `DELETE /api/tasks/:id` deletes one task.
- `DELETE /api/tasks` deletes all completed tasks for the current user.
- `GET /api/categories` lists the user's categories.
- `POST /api/categories` creates a category.
- `PATCH /api/categories/:name` renames a category and updates that user's tasks.
- `DELETE /api/categories/:name` deletes a category without deleting tasks.

MongoDB ObjectIds are exposed as strings. Every task and category stores a `userId`, so one user cannot read or modify another user's data. Tasks and categories are no longer stored in `localStorage`; only the UI theme is local.
