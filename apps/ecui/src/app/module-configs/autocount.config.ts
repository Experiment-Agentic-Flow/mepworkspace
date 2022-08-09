import { AutocountConfig } from '@hcworkspace/shared/estimating/autocount/data-access';
import { environment } from '../../environments/environment';

export const autocountConfig: AutocountConfig = {
  autocountURI: environment.autocountURI,
};
