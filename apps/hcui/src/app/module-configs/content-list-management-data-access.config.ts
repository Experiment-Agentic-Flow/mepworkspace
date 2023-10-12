import { environment } from '../../environments/environment';
import { ContentListManagementConfig } from '@hcworkspace/shared/content/list-management/data-access';

export const contentListManagementConfig: ContentListManagementConfig = {
  listManagementURI: environment.listManagementURI,
};
