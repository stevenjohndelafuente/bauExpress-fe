# BAUExpress — Staff Dashboard & Student Profile

This VS Code-ready React + TypeScript + Vite project contains the BAUExpress source exported with the Figma design. The requested Staff Dashboard (`/admin`) and Student Profile (`/account/profile`) are included with their shared layouts, icons, and restored image assets. The original project structure and supporting app files are retained so the selected screens continue to work with their existing interactions.

## Requested background
The staff dashboard and student account/profile area use `#E8EFFF`. The color is scoped to those two areas rather than changing unrelated app screens.

## Run in VS Code
1. Extract this folder and open it in Visual Studio Code.
2. Install Node.js (LTS), if needed.
3. In the integrated terminal run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite.

## Relevant routes
- Staff Dashboard: `/admin` (requires staff login; demo credentials are in `src/pages/admin/AdminLoginPage.tsx`).
- Student Profile: `/account/profile` (requires a student session; use the signup/login flow).

## Project structure
- `src/pages/admin/DashboardPage.tsx` — staff dashboard
- `src/pages/student/ProfilePage.tsx` — student profile
- `src/layouts/AdminLayout.tsx` — staff navigation and dashboard shell
- `src/layouts/AccountLayout.tsx` — student account navigation and profile shell
- `src/assets/` — image assets restored from the Figma Make export
- `src/components/`, `src/data/`, `src/app/` — shared UI, data, and app state
