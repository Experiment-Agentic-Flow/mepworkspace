import { ControlPanelDataAccessConfig } from '@hcworkspace/electricaldomain/controlpanel/data-access';

import { environment } from '../../environments/environment';

export const projectConfig: ControlPanelDataAccessConfig = {
  production: environment.production,
  viewProject_URI: environment.viewProject_URI,
  createEvent_URI: environment.createEvent_URI,
};
