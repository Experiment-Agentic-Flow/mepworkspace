import { ScalesConfig } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { environment } from '../../environments/environment';

export const scalesConfig: ScalesConfig = {
  scalesURI: environment.scalesURI,
};
