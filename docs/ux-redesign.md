# UX redesign: Task Manager

## Purpose and scope

The interface was revised using the principles in lectures 1–7 and 9–11. The goal was to make the existing task workflow easier to scan and operate while keeping task creation, search, sorting, filters, categories, themes, and account controls in place.

The current codebase and lecture notes do not contain interview findings or usability-test results. The design therefore starts from one explicit hypothesis: a person using this app wants to capture a task quickly, understand what is active, and find or update a task without remembering hidden steps. That is a working assumption, not a research finding.

## Screenshots

The dashboard comparison uses the same representative tasks and desktop viewport (1440 × 1100). The original dashboard image was rendered from the original stylesheet and UI labels in the repository; the task content is sample data, not a user's account data. The login image is a capture of the original screen. Redesigned dashboard images use the same sample content in temporary local preview routes, which were removed after capture. The mobile image uses a 390 × 844 device viewport.

### Dashboard — before and after

| Before | After |
| --- | --- |
| ![Original task dashboard](screenshots/before-dashboard.png) | ![Redesigned task dashboard](screenshots/after-dashboard.png) |

The original screen used a patterned background, translucent panels, strong shadows, and several competing accent treatments. The new screen gives the task list and quick-add form a calmer background, clearer grouping, and one consistent action color. The existing summary cards remain, but use less visual weight.

### Light and dark themes — same dashboard

| Light | Dark |
| --- | --- |
| ![Redesigned dashboard in light theme](screenshots/after-dashboard.png) | ![Redesigned dashboard in dark theme](screenshots/after-dashboard-dark.png) |

Both captures use the same layout, content, and 1440 × 1100 viewport. The dark theme uses deep green-black canvas and raised surfaces, softer borders, pale text, and a mint accent. Priority and completion states retain their own text labels as well as color cues. The total-task icon also has a dark-specific surface so it does not appear as a bright white patch.

The dark theme reuses the same spacing, typography, grouping, and control states as the light theme. This keeps the interface predictable when switching themes, while theme-specific colors preserve text and control contrast. The preference remains available from the header and is saved for later visits; light stays the default for users without a saved preference.

### Login — before and after (dark theme in both screenshots)

The two images use the same dark theme and viewport, so the comparison shows the redesign rather than a theme change.

| Before | After |
| --- | --- |
| ![Original login screen](screenshots/before-login.png) | ![Redesigned login screen](screenshots/after-login.png) |

The form remains centered and familiar. Labels, field boundaries, the main action, and the explanation under the heading have more contrast and consistent spacing.

### Mobile dashboard

![Redesigned dashboard at 390 × 844](screenshots/after-dashboard-mobile.png)

On a narrow viewport, the summary becomes a two-column grid, task-entry fields stack, and workspace controls become a single column. The screenshot shows the first viewport; the task list continues below it.

## Decisions and rationale

| Change | Why it was made | Lecture principles |
| --- | --- | --- |
| Replaced the patterned, glass-like background with a quiet canvas, solid surfaces, and restrained green accent | The old grid, gradients, shadows, badges, and button treatments competed for attention. One clear accent now marks primary actions and active selections. | L3 focus and whitespace; L4 color simplicity and perception; L6 hierarchy, contrast, balance, and the 60–30–10 palette guideline |
| Reduced the dashboard to a centered 1000 px content column with consistent spacing | A stable content width improves scanning on large screens; the grid changes structure on smaller ones instead of shrinking controls. | L4 grid and screen scanning; L6 balance and whitespace; L11 responsive quality |
| Renamed the task-entry section to “Add a task” and made its button the most prominent action | The wording states the outcome and follows a familiar task-list mental model. The first action is easy to locate. | L1 useful and findable; L2 effectiveness and ease of learning; L3 clear headings and visible actions; L4 mental models |
| Kept priority, category, and due date beside the task field | Related details stay close to the task they describe, reducing the need to remember or revisit the item later. | L4 recognition over recall; L6 grouping and Gestalt principles |
| Kept search, category, sorting, and status filters together in the workspace panel | Related controls share one location and a clear “Your tasks / Your categories” view switch. This supports recognition and reduces hunting. | L2 consistency and efficiency; L3 visual hierarchy; L4 familiar metaphors and recognition; L11 navigation |
| Preserved totals and completion progress, while reducing the cards' visual weight | Counts and progress expose the current state without taking attention away from the tasks. | L3 show progress and current state; L6 scale and hierarchy; L11 visibility of system status |
| Added accessible names to controls, pressed states to filters, a labeled progress value, visible keyboard focus, and reduced-motion support | These changes make controls easier to identify with assistive technology and keyboard navigation, and avoid relying on color alone for state. | L1 accessibility; L6 contrast; L7/L8 inclusion; L11 accessibility and consistency |
| Added an inline message for an empty task name or failed task creation, and tailored the empty state to whether tasks exist | The user gets a clear next step or recovery hint instead of a silent failure or a misleading empty state. | L2 effectiveness and error tolerance; L4 error prevention and clear messages; L11 status and error recovery |
| Reworked both light and dark themes with the same structure, plus distinct surface and text colors | People can switch to their preferred appearance without relearning the interface. Dark surfaces use a softened mint accent and readable text; a dark-specific summary icon avoids a bright patch. A saved theme choice is preserved, while light remains the default for new users. | L4 perception and consistent color use; L6 contrast and consistency; L7/L8 inclusion; L11 customization |

The styling and interaction patterns are shared across the login form, task workspace, and category management so that controls, spacing, and feedback remain consistent.

## Holiday calendar integration

The workspace now has a separate **Holidays** view. It adds date-planning context without adding another card or badge to every task. The calendar defaults to Latvia, allows the user to switch countries, remembers that choice in the browser, and shows national and regional scope in the selected-day details. The month grid marks public holidays (excluding observances), supports arrow-key movement between dates, and collapses to simple markers on a narrow screen. A month agenda provides readable holiday names on both mobile and desktop.

The server proxies the Nager.Date Community API v4 and caches country lists for a week and holiday results for a day. This avoids exposing provider details in client code, limits repeat requests, and lets the interface show a retry message if the provider is unavailable. The calendar cites its data source in the UI. See [holiday calendar implementation notes](holiday-calendar.md).

The screenshots in that document show the new calendar in light and dark themes and on a 390 px mobile viewport. They document the current feature states; they are not a before/after comparison.

The API provides national and first-level regional data; regional holidays are labeled as such rather than presented as applying to everyone. Formal participant testing and contrast testing are still outstanding.

## How the lecture guidance was applied

- **Lectures 1–2 — UX and usability:** Retained the core user goal and made the primary action explicit. Labels and messages support task completion; familiar controls keep the interaction learnable.
- **Lectures 3–4 — focus, cognition, and psychology:** Reduced decorative noise, grouped related controls, surfaced progress and selection state, and kept item details near each task.
- **Lecture 5 — user-centered design phases:** Treated this implementation as a concept/design iteration based on the available product and course material. User research and evaluation remain necessary phases, rather than being presented as completed.
- **Lecture 6 — visual design:** Applied hierarchy, scale, contrast, balance, whitespace, and a limited palette to make the interface communicate task priority instead of serving as decoration.
- **Lectures 7, 9, and 10 — prototype testing and contemporary UX:** Prepared a high-fidelity implementation that can be evaluated on desktop and mobile. Inclusive controls and reduced motion were included; no claims are made about unrun participant studies.
- **Lecture 11 — quality requirements and heuristics:** Improved visibility of system status, familiar language, consistency, error feedback, recognition, accessibility, and minimalist presentation. Help and undo/recovery coverage are still incomplete.

## Review and validation

I rendered and inspected the redesigned screens at the documented desktop and mobile viewport sizes. For the holiday integration, I also verified the app routes against live provider data (204 supported countries; 49 Latvian API entries for 2026, of which 16 are tagged `Public`). `npm run lint` completed successfully, and `git diff --check` reported no whitespace errors. No automated test suite or participant usability study was run.

The lecture notes describe usability testing as iterative and evidence-based. To validate the design with users, test these scenarios without coaching participants:

1. Add a task with a priority, category, and due date.
2. Find that task using search and a status/category filter.
3. Mark a task complete, edit its details, and remove a task.
4. Switch themes and find category management.

Record task completion, time, errors, and participant feedback. Include a five-second first-impression check and a first-click check for “add a task.” Observe where people hesitate, prioritize repeated issues by severity, revise, and retest.

### Known gaps

- The assumed user and workflow have not been confirmed through interviews or observation.
- The task-creation path now reports failures, but edit, delete, and category-management failures do not yet have equally clear recovery messages.
- Delete actions do not offer undo. A recoverable delete flow should be considered and tested before calling error recovery complete.
- Contrast, screen-reader behavior, and success/time/error rates need evaluation with assistive technology and representative users.
- Dark-theme contrast has been visually reviewed in the screenshot but still needs a formal contrast check on text, badges, focus rings, and disabled states.

## Lecture notes used

The design rationale was based on the ten supplied files: lectures 1–7, 9, 10, and 11 (there was no lecture 8 file in the list). Their main points were treated as design guidance; they did not contain instructions to run commands, edit files, or publish the application.
