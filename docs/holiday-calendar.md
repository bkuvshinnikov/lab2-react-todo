# Holiday calendar integration

## Purpose

The calendar helps task-planning users check public holidays before setting or interpreting a due date. It lives in a separate workspace view so holiday information does not compete with the task list.

## Data source and architecture

- Provider: [Nager.Date Community API v4](https://github.com/nager/Nager.Date/blob/main/doc/examples/rest-api.md).
- Annual holiday endpoint: `GET https://nagerholidays.com/api/v4/Holidays/{countryCode}/{year}`.
- Supported country list: `GET https://nagerholidays.com/api/v4/Countries/Available`.
- The browser calls the app's `/api/holidays` and `/api/holidays/countries` route handlers. Those handlers validate query parameters, fetch the provider response on the server, handle timeout/upstream errors, and cache provider data for 24 hours or 7 days respectively.
- The provider returns a `204` response when a country/year has no holiday data; the app represents this as an empty calendar rather than a parsing error.
- No provider key is stored in the browser. Country preference is stored locally in the user's browser; holiday data is not added to the task database.

Nager.Date v4 returns English holiday names, date, country, holiday types, national scope, and first-level subdivision codes. The API also includes observances, so the calendar shows only entries tagged `Public` to keep the view focused on days off. Regional public holidays are labeled as regional, because they may not apply across the whole country. The provider does not supply city-level calendars.

## UI and UX decisions

- **Separate workspace view:** holidays support planning, but are secondary to task creation and completion. Keeping the calendar behind its own “Holidays” view preserves the task workspace's focus.
- **Country control with a sensible default:** Latvia is selected initially for this project context, and the user can switch countries. Their choice is remembered locally to avoid repeated setup.
- **Month grid plus agenda:** the grid makes public holiday dates easy to scan; the adjacent “This month” list keeps names readable and lets users jump to a date.
- **Selected-day detail:** the selected date shows the holiday name and whether it is nationwide or regional. This reduces ambiguity when a date has multiple or region-specific events.
- **Keyboard and assistive technology:** date cells have spoken date/event labels, selected states, visible focus, and arrow-key movement. Month controls and country selection have explicit accessible names.
- **Responsive behavior:** desktop shows the calendar and agenda side by side. Narrow screens stack them and replace crowded holiday names in cells with markers; the agenda retains the full names.
- **Error recovery:** loading and failure are announced, failures include a retry action, and an empty month is described without looking like a broken request.
- **Dark mode:** the view uses the existing theme tokens so text, panels, selected dates, and holiday markers follow the user's saved theme.

These choices follow the supplied lecture principles: the separate view and public-only filter reduce competing information and cognitive load (Lectures 3–4); the month grid, agenda, and familiar country selector support recognition and scanning (Lectures 2 and 6); keyboard movement, spoken date labels, visible focus, and clear loading/error feedback support accessibility, consistency, and system status (Lectures 1, 7, and 11). This implementation has not been validated in a participant usability study.

## Screenshots

These images document the new calendar view in different viewport and theme states; light and dark are theme variants, not a before/after comparison.

![Holiday calendar in the light theme on desktop](screenshots/holiday-calendar-preview.png)

![Holiday calendar in the dark theme with a selected holiday](screenshots/holiday-calendar-dark.png)

![Holiday calendar on a 390 px mobile viewport](screenshots/holiday-calendar-mobile.png)

## Limits and follow-up

- Holiday dates are supplied by an external service and can change. They are cached for one day, so updates may not appear immediately.
- The displayed regional codes come from the provider; this version does not map each code to a human-readable region name.
- The calendar has been visually reviewed in desktop and a 390 px mobile browser viewport. No participant usability study or formal contrast audit has been completed.
