// Enabled by default for the database upgrade. Rebuild with false to reopen.
export const MAINTENANCE_MODE = import.meta.env.VITE_MAINTENANCE_MODE !== 'false';

export const isMaintenancePage = (path) => MAINTENANCE_MODE && !(
  path === '/admin' || path.startsWith('/admin/') ||
  path === '/admin-login' || path === '/admin-reset-password'
);
