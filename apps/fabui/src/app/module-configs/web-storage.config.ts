import { WebStorageDataAccessConfig } from '@hcworkspace/fabui/shared/web-storage/data-access';
import {
  PROJECT_LIST_FILTER_CONTEXT,
  PROJECT_WIZARD_FORM_DATA_CONTEXT,
  ProjectListFilterState,
  ProjectWizardFormData,
  WebStorageContext,
} from '@hcworkspace/fabui/shared/web-storage/model';

const contexts: WebStorageContext<unknown>[] = [
  PROJECT_WIZARD_FORM_DATA_CONTEXT,
  PROJECT_LIST_FILTER_CONTEXT,
];

export const webStorageConfig: WebStorageDataAccessConfig = {
  contexts,
  keyPrefix: 'fabui.',
};

export {
  PROJECT_LIST_FILTER_CONTEXT,
  PROJECT_WIZARD_FORM_DATA_CONTEXT,
  ProjectListFilterState,
  ProjectWizardFormData,
};
