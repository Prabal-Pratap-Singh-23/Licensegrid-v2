# LicenseGrid

SaaS license and subscription tracker built for Front End Engineering-II (25CSE0203), Project Evaluation-III.

## New in Evaluation-III
- `/currency`: REST API with loading, error, empty and retry states (`hooks/useFetch.js`)
- Debounced search, pagination and `useMemo` on People
- Route-level code splitting with `React.lazy` and `Suspense`
- Jest and React Testing Library tests: `npm test`
- Optional `.env` (copy `.env.example`); add the same variable in Vercel

- One currency control for every signed-in page (`Layout.jsx`, `money()` in `helpers.js`)

## Viva: be ready to answer
1. Why does `useDebounce` clear its timer?
2. What does `AbortController` prevent in `useFetch`?
3. Why is `current` calculated instead of stored?
4. Why is `Suspense` inside `Layout` as well as around the routes?

## Run
```
npm install
npm run dev
```
Build: `npm run build`. Deploy on Vercel (`vercel.json` already handles client-side routes).

## Architecture (for the viva)
| Concern | Where | Why |
|---|---|---|
| Routing | `App.jsx`, `components/Layout.jsx` | Nested routes + `<Outlet />`, dynamic `/licenses/:id`, 404 route |
| Global business state | `context/LicenseContext.jsx` | Context + `useReducer`: licenses, seats, activity log, undo, loading/error |
| Cross-cutting state | `store/` (3 Redux Toolkit slices) | `alerts` (banner), `settings` (role, theme, budget), `requests` (shadow IT) |
| Local UI state | page components (`useState`) | Search, filter, sort, modals: only one page needs them |
| Forms | `components/*Form.jsx` | Reusable `InputField` / `SelectField`, validation on blur and submit |
| Derived data | `utils/helpers.js` | KPIs, savings, duplicates, alerts computed from licenses, never stored |
| Roles | `hooks/useIsAdmin.js` | Viewers see everything; edit buttons are hidden |

Data persists in `localStorage` (`licensegrid.v2`, `licensegrid.settings`, `licensegrid.requests`).

## Sign in (demo accounts)
| Role | Email | Password |
|---|---|---|
| IT admin (full access) | admin@licensegrid.com | admin123 |
| Finance (read only) | finance@licensegrid.com | finance123 |

Routes: `/` Home (public), `/login` (public), everything else requires sign-in (`components/RequireAuth.jsx`).
