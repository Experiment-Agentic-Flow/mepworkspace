export const ROUTE_PATHS = {
  CUSTOMERS: 'customers',
  PROJECTS: 'projects',
  JOBS: 'jobs',
  ALL_JOBS: 'all-jobs',
  CHANGE_ASSOCIATED_PROJECT: 'change-associated-project',
  SET_JOB: 'job',
  SET_JOB_ERROR: 'set-job-error',
  DRAWINGS: 'drawings',
  MODELS: 'models',
  GRAPHICAL_TAKEOFF: 'graphical-takeoff',
  TAKEOFF: 'takeoff',
  REGION: 'region',
  SETTINGS: 'settings',
  COMPANY_SETTINGS: 'companysettings',
  API_ERROR: 'apiError',
  EULA: 'eula',
  DRAWING_VIEWER: 'drawing-viewer',
  LOGOUT: 'logout',
  EXTERNAL_REDIRECT: 'externalRedirect',
  INVALID_LICENSE: 'invalidLicense',
  ATTACHMENTS: 'attachments',
  MANAGE_PROJECT: 'manage-project',
  QUANTITY_TAKEOFF: 'quantity-takeoff',
  LOGIN: 'login',
  HOME_LOGIN: 'home/login',
  HOME_LOGIN2: 'home/login2',
  EMBED_LOGIN: 'embed/login',
};

export function windowLocationIsLogin() {
  return [ROUTE_PATHS.LOGIN, ROUTE_PATHS.HOME_LOGIN, ROUTE_PATHS.HOME_LOGIN2, ROUTE_PATHS.EMBED_LOGIN].includes(
    window.location.pathname.slice(1) // slice to remove leading slash (e.g. "/login" becomes "login")
  );
}
