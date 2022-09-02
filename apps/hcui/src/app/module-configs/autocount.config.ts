import { environment } from '../../environments/environment';
import { AutocountConfig } from '@hcworkspace/shared/estimating/autocount/data-access';

export const autocountConfig: AutocountConfig = {
  autocountURI: environment.autocountURI,
};
