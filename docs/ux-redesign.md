# Task Manager: Full-Stack Application and UI/UX Redesign

## UFCE4W-30-2: Web Development and User Experience

## Project overview

This report describes the Task Manager application developed for the UFCE4W-30-2 Web Development and User Experience coursework and its subsequent interface redesign. The project began as a React and Vite ToDo lab and was developed into a full-stack application using Next.js, TypeScript, MongoDB Atlas, authentication, server-side API routes, and Vercel. The redesign applies usability, user focus, cognition, cognitive load, visual design, accessibility, and quality concepts from the supplied course lectures (Lectures 1–7, 9–11). No Lecture 8 file was supplied.

The application supports a signed-in user in creating and managing tasks and categories, organizing work by priority and due date, and viewing public holidays. Its primary design goal is to make the task workflow and current workspace state easier to understand while preserving the functions developed for the Web Programming project.

## Domain analysis

The application belongs to the personal productivity and task-management domain. People use a task manager to move reminders out of working memory, decide what deserves attention, and track work until completion. A useful task record therefore needs more than a text label: this application associates a task with its owner, completion state, priority, category, due date and timestamps. Categories provide a lightweight way to group tasks without requiring a separate project-management hierarchy. Search, status filters and sorting help users find work as the list grows.

The primary actor is an authenticated individual. Their main workflow is to sign in, create a task, optionally assign its priority, category and due date, then review, update, complete or delete it. Registration and login protect personal data. The holiday calendar is a supporting planning function: a user chooses a country, scans dates and holiday names, and considers the information alongside their own commitments. Holiday data comes from an external provider and is not part of a user’s task records.

The domain boundary excludes shared task ownership, comments, file attachments, calendar synchronization and city-level holiday information. These exclusions keep the project focused on an individual workflow and its required full-stack features. Because no interviews or observation were conducted, the assumed user and workflow need confirmation before the product is treated as validated for a wider audience.

## Requirements and scope

The implemented functional requirements are registration, login and logout; authenticated task and category management; task completion, priority, category and due-date handling; search, filtering and sorting; theme selection; and a public-holiday calendar with country selection. The principal non-functional requirements are user-data separation, responsive presentation, usable keyboard controls, clear status and error feedback, and reliable access to stored data and the external API.

The application is intended for people who want a straightforward personal task list. That audience and its detailed workflow have not been confirmed through interviews or observation, so this is a project assumption rather than a research finding. The application does not currently provide a shared team workspace or city-level holiday calendars.

## Technology and architecture

The client uses Next.js 16.3.5 App Router, React 19.2.8 and TypeScript 5. The main interface is styled with Sass/SCSS 1.105 and CSS custom properties; Tailwind CSS and PostCSS packages are installed but are not the styling system used by the main interface. The server uses the Node.js runtime and Next.js route handlers. MongoDB Atlas is accessed through the official MongoDB Node.js driver 7.x. Password hashing uses Node.js `scrypt`. ESLint 9, TypeScript and Node.js’s built-in test runner are used as development tools.

The browser renders the interactive task manager and sends requests to the application’s server routes. The root page is a dynamic server-rendered route: it checks the current session, redirects unauthenticated visitors to the login page, and supplies the signed-in user’s basic details to the client task manager. This keeps session checks and database access on the server while allowing task controls to respond interactively in the browser. Next.js documents this split between server and client components as a way to keep server-only work out of the client bundle (Vercel, n.d.a).

The main data flow is:

Browser interface → Next.js route handlers → MongoDB Atlas

The holiday feature adds a second server-side path:

Browser interface → `/api/holidays` or `/api/holidays/countries` → Nager.Date API

The application’s route handlers provide a boundary for validation, authentication, database operations, and external API error handling. Next.js route handlers support defining server endpoints within the App Router (Vercel, n.d.b).

The architecture can be summarized as follows:

```mermaid
flowchart LR
  U[User] --> B[Browser UI<br/>Next.js and React]
  B -->|session cookie and JSON requests| R[Next.js route handlers]
  R -->|users, sessions, tasks, categories| DB[(MongoDB Atlas)]
  R -->|country and year request| API[Nager.Date API v4]
  R -->|JSON response| B
  V[Vercel hosting] -. serves .-> B
  V -. runs .-> R
```

## Database and session management

MongoDB stores users, sessions, tasks and categories. User records contain a name, email, password hash and creation date. Session records contain a user identifier, token hash, creation date and expiry. Tasks contain their owner’s user ID, text, completion state, priority, category, due date and timestamps. Categories contain their owner’s user ID, name and creation date. Indexes support unique email addresses, unique session token hashes, session expiry, task ordering by user and creation date, and unique category names per user.

The server connects using `MONGODB_URI` and `MONGODB_DB`; a cached MongoDB client is configured with a connection pool and server-selection timeout. Create, read, update and delete operations are performed by the application’s database code. Task and category queries are scoped to the signed-in user’s ID, which is the main application-level data-isolation control.

At registration, the password is hashed using `scrypt` with a random 16-byte salt and a 64-byte derived key. Login derives a new key and compares it with the stored hash using a timing-safe comparison. OWASP recommends using a password-hashing function designed to make guessing expensive and gives `scrypt` parameter guidance (OWASP, n.d.a).

On login, the server creates a random 32-byte session token and sets a seven-day cookie with `HttpOnly`, `SameSite=Lax`, path `/`, and `Secure` in production. The server checks the token hash and expiry for protected operations. Session documents now use MongoDB-generated IDs and store the SHA-256 token hash rather than the raw token. Sessions created by the earlier implementation may still contain a raw token as `_id`; they expire through the seven-day TTL index. Logout deletes the matching session and clears the cookie. OWASP’s session guidance emphasizes protecting session identifiers and using appropriate cookie attributes (OWASP, n.d.b). Rate limiting and email verification are not implemented.

## External API integration: public holidays

The calendar uses Nager.Date Community API v4. The server requests annual holiday data from `https://nagerholidays.com/api/v4/Holidays/{countryCode}/{year}` and supported countries from `https://nagerholidays.com/api/v4/Countries/Available` (Nager.Date, n.d.). The browser calls the application’s `/api/holidays` and `/api/holidays/countries` routes rather than calling the provider directly.

The routes validate the country code and year, apply an eight-second request timeout, map upstream and network failures to application errors, and cache holiday responses for 24 hours and country lists for seven days. A provider `204` response becomes an empty calendar. The interface displays entries whose event type is `Public`, avoiding the presentation of observances as public holidays. It shows whether an entry is nationwide or regional. The provider returns first-level subdivision codes but does not provide a city-level calendar; the application does not currently translate those codes into readable region names. Holiday data is not stored in MongoDB. Latvia is the initial country. A different country is remembered across visits only when preference storage is enabled; otherwise, the selection lasts for the current page session.

The holidays view is a separate workspace tab so that planning information remains available without adding another block to the task list. The month grid supports date scanning, while the adjacent agenda preserves readable holiday names. Selecting a date shows its holiday details. The calendar includes loading, empty and error states, a retry action, accessible date labels and arrow-key navigation. On a narrow viewport, the grid and agenda stack vertically.

## UI/UX redesign and rationale

The redesign reduces the decorative grid, translucent surfaces and heavy shadows used by the earlier interface. A quieter canvas, clearer surfaces and a restrained accent color make task content and primary actions easier to distinguish. This applies the lecture emphasis on user focus and cognitive load, alongside hierarchy and contrast in visual design (UFCE4W-30-2 course lecture materials, 2026, Lectures 3–4 and 6).

Related task-entry fields are grouped together, and the section is labelled “Add a task”. Search, sorting and filters are grouped in the workspace area. The content width is limited on large screens, and the layout reorganizes on narrow screens so controls do not have to compress into a desktop row. These choices support scanning, recognition and responsive quality (UFCE4W-30-2 course lecture materials, 2026, Lectures 2, 4 and 11).

Light and dark themes share the same structure and interaction patterns. This keeps navigation and control locations consistent while adapting surface and text colors. Visible keyboard focus, accessible control labels, task-creation feedback and reduced-motion support improve the interface’s communication and accessibility. These are implementation choices; a complete contrast audit and assistive-technology evaluation have not been conducted. WCAG 2.2 provides criteria for perceivable, operable, understandable and robust interfaces (W3C, 2024).

The cookie and browser-storage panel explains that the sign-in cookie is necessary and always active. It offers an optional preference-storage choice for remembering the theme and holiday country. Those values use browser local storage rather than cookies; declining or later revoking the choice removes them. The application currently has no analytics or advertising cookies. A persistent settings control lets a person revisit the choice. This avoids presenting non-existent tracking categories as active settings and gives the user a clear way to change the optional storage decision.

The pages use HTML landmarks and structure: a document language, `main`, `header`, named `section` elements, a labelled form, headings and `footer`. Controls expose labels and state to assistive technology. These semantic elements help browsers and assistive tools identify page regions; automated scores alone do not establish conformance to every WCAG criterion.

The screenshots show the redesign in context. The dashboard comparison uses the same sample tasks and a 1440 × 1100 desktop viewport. The login comparison uses the dark theme on both sides so that it compares the form design rather than a theme change. The light and dark dashboard images are theme variants of the same redesigned screen.

### Dashboard: before and after

![Original task dashboard](screenshots/before-dashboard.png)

![Redesigned task dashboard](screenshots/after-dashboard.png)

### Redesigned dashboard: light and dark themes

![Dashboard in the light theme](screenshots/after-dashboard.png)

![Dashboard in the dark theme](screenshots/after-dashboard-dark.png)

### Login: before and after

![Original login screen](screenshots/before-login.png)

![Redesigned login screen](screenshots/after-login.png)

### Mobile dashboard

![Dashboard at a 390 px viewport width](screenshots/after-dashboard-mobile.png)

### Holiday calendar

![Holiday calendar in the light theme](screenshots/holiday-calendar-preview.png)

![Holiday calendar in the dark theme](screenshots/holiday-calendar-dark.png)

![Holiday calendar on mobile](screenshots/holiday-calendar-mobile.png)

### Responsive and privacy-settings checks

![Login page and consent banner at 390 CSS pixels](screenshots/qa-login-mobile.png)

![Login page at a 768 CSS pixel tablet viewport](screenshots/qa-login-tablet.png)

![Login page at a 1440 CSS pixel desktop viewport](screenshots/qa-login-desktop.png)

![Cookie and browser-storage settings expanded on mobile](screenshots/qa-cookie-settings-mobile.png)

The images are stored in the `screenshots/` folder beside this document. Keep that folder beside the Markdown file when moving both into Obsidian.

## SEO, rendering and deployment

The root layout defines the document language as English and sets the title to “Task Manager” and the description to “Organize your day. Focus on what matters.” Login and registration have route-specific titles and descriptions. `metadataBase`, Open Graph and Twitter card fields use the production site URL, and `app/opengraph-image.tsx` generates a 1200 × 630 sharing image. Next.js supports page metadata and file-based sitemap and robots routes through its Metadata API (Vercel, n.d.c). The generated `sitemap.xml` lists the public login and registration pages; `robots.txt` allows public routes and disallows `/api/`. The authenticated dashboard is dynamically rendered and redirects signed-out visitors, so it is not included in the sitemap. SEO coverage is appropriate to this small signed-in tool but does not include public product content or structured data.

The project is configured for deployment on Vercel and uses GitHub for source control. During the current check, the public Vercel alias redirected to `/login`, but `/robots.txt` returned 404. The production response did not contain the new metadata and styling, which confirms that the current local changes were not yet deployed at that time. The local production build returned `200` for `/robots.txt`, `/sitemap.xml`, `/opengraph-image` and `/login`. A successful build alone does not establish that the intended production deployment is live; the deployed commit and both holiday API routes still need confirmation after publication.

## Validation and limitations

The current revision passed `npm run lint`, `npm test` and `npm run build -- --webpack`. All 12 automated tests passed. They cover registration input and error handling, password hashing, task and category route behavior, user scoping, session-token storage, and preference-storage opt-in and withdrawal. A browser check exercised the consent panel: it opened settings, enabled preference storage, reopened settings and selected “Only necessary”; the stored preference changed accordingly and saved theme data was removed. These tests do not exercise every authenticated workflow against a live database.

The holiday routes were also checked against the live provider through the local server: the country route returned 204 supported countries, and the Latvia 2026 route returned 49 holidays, including 16 tagged `Public`. Both routes returned HTTP 200. This is a request and response check; it does not measure provider availability over time.

Lighthouse 13.9.1 was run against the local production login page. Scores are performance, accessibility, best practices and SEO, in that order. Mobile scored 100, 100, 100 and 100. Desktop scored 100, 100, 100 and 100. A custom 768 × 1024 CSS-pixel viewport, used to represent a tablet because Lighthouse offers mobile and desktop form factors rather than a separate tablet preset, scored 89, 100, 100 and 100. The tablet performance result varied from the other viewport runs; these values describe this local login-page run and should not be generalized to the authenticated dashboard or production server. The viewport screenshots show the login page and consent panel, not a Lighthouse report screenshot.

Chrome DevTools measured the login page at 390, 768 and 1440 CSS pixels. At each width, `document.documentElement.scrollWidth` equalled the viewport width, so no horizontal overflow was detected. The mobile check exposed and then verified a fix for overflow in the auth card and consent panel. Responsive screenshots are included above. The app’s dashboard and holiday calendar have separate existing mobile screenshots; a signed-in dashboard could not be measured in this browser pass without using an account session.

No participant usability study has been conducted, so there are no participant findings, task-success rates or completion-time results to report. The browser check of the cookie settings is functional verification, not user research. A moderated study should ask representative users to register or sign in, add and find a task, switch themes, choose a holiday country and navigate the calendar with a keyboard. Record task completion, time, errors and points of hesitation, then revise the interface from observed evidence. Additional work includes a full contrast and screen-reader review, clearer recovery feedback for category and task edits or deletion, and an Undo action for deletion.

## Conclusion

The project combines a responsive task-management interface with authenticated server routes, MongoDB persistence and a server-mediated public-holiday API. The redesign makes the main workflow more visually focused, provides consistent light and dark themes, and presents holidays in a separate planning view. The architecture and features address the coursework’s full-stack, database, session and external API requirements. Accessibility, SEO and usability evaluation have meaningful limitations, and the public deployment must be checked to confirm that the current version is live. The report’s claims distinguish implemented behavior and recorded checks from work that remains to be verified.

## References

Nager.Date (n.d.) *REST API examples*. Available at: https://github.com/nager/Nager.Date/blob/main/doc/examples/rest-api.md (Accessed: 28 December 2026).

OWASP (n.d.a) *Password Storage Cheat Sheet*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html (Accessed: 28 December 2026).

OWASP (n.d.b) *Session Management Cheat Sheet*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html (Accessed: 28 December 2026).

MongoDB (n.d.) *MongoDB Node.js Driver*. Available at: https://www.mongodb.com/docs/drivers/node/current/ (Accessed: 28 December 2026).

TSI (2026) *Coursework or Assessment Specification: UFCE4W-30-2 Web Development and User Experience*. Unpublished assessment brief.

UFCE4W-30-2 course lecture materials (2026), *Lectures 1–7 and 9–11*. Unpublished course materials.

Vercel (n.d.a) *Server and Client Components*. Available at: https://nextjs.org/docs/app/getting-started/server-and-client-components (Accessed: 28 December 2026).

Vercel (n.d.b) *Route Handlers*. Available at: https://nextjs.org/docs/app/getting-started/route-handlers (Accessed: 28 December 2026).

Vercel (n.d.c) *Metadata and SEO*. Available at: https://nextjs.org/docs/app/api-reference/functions/generate-metadata (Accessed: 28 December 2026).

Google (n.d.) *Lighthouse*. Available at: https://developer.chrome.com/docs/lighthouse/overview (Accessed: 28 December 2026).

W3C (2024) *Web Content Accessibility Guidelines (WCAG) 2.2*. Available at: https://www.w3.org/TR/WCAG22/ (Accessed: 28 December 2026).
