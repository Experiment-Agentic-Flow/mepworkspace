import { ScalesConfig } from '@hcworkspace/shared/scales/data-access';
import { environment } from '../../environments/environment';

export const scalesConfig: ScalesConfig = {
    scalesURI: environment.drawingsURI + '/scales'
};