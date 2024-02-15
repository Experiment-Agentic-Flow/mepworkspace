import { AutoRenameConfig } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { environment } from '../../environments/environment';

export const autoRenameConfig: AutoRenameConfig = {
  drawingsURI: environment.drawingsURI,
};
