import { environment } from '../../environments/environment';
import { AutoRenameConfig } from '@hcworkspace/shared/estimating/auto-rename/data-access';

export const autoRenameConfig: AutoRenameConfig = {
  patternURI: environment.patternURI,
  drawingsURI: environment.drawingsURI
};