import { SingleLineDiagramDataAccessConfig } from '../../../../../libs/electricaldomain/singlelinediagram/data-access/src/lib/config/singlelinediagram.config';

import { environment } from '../../environments/environment';

export const singlelinediagramConfig: SingleLineDiagramDataAccessConfig = {
  production: environment.production,
  viewProject_URI: environment.viewProject_URI,
};
