import { ConnectViewerConfig } from '@hcworkspace/livecount/connect-viewer/feature';
import { environment } from '../../environments/environment';

export const connectViewerConfig: ConnectViewerConfig = {
  trimbleConnectEnvironment: environment.trimbleConnectEnvironment,
};
