import { ApiMessageHandlerRule, ApiMessagesDataAccessConfig } from '@hcworkspace/fabui/shared/api-messages/data-access';

/*
const projectListHandler: ApiMessageHandlerRule = {
  match: (message) => message.context === 'projects.project-list',
  delivery: 'toast',
  toastDurationMs: 3000,
};

const projectCreateHandler: ApiMessageHandlerRule = {
  match: (message) => message.context === 'projects.project-create',
  delivery: 'modal',
};

const projectUpdateHandler: ApiMessageHandlerRule = {
  match: (message) => message.context === 'projects.project-update',
  delivery: 'modal',
};

const projectDeleteHandler: ApiMessageHandlerRule = {
  match: (message) => message.context === 'projects.project-delete',
  delivery: 'toast',
  toastDurationMs: 3000,
};

const confirmModalHandler: ApiMessageHandlerRule = {
  match: (message) => message.context === 'confirm',
  delivery: 'modal',
  requireConfirmation: true,
  confirmText: 'Confirm',
  cancelText: 'Cancel',
};

const errorModalHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'error' && message.context !== 'project-list',
  delivery: 'modal',
};

const toastHandler: ApiMessageHandlerRule = {
  match: () => true,
  delivery: 'toast',
  toastDurationMs: 4000,
};
*/

const defaultHandler: ApiMessageHandlerRule = {
  match: () => false,
  delivery: 'none',
};

export const apiMessagesConfig: ApiMessagesDataAccessConfig = {
  defaultContext: 'api',
  ignoreStatuses: [],
  ignoreUrls: [],
  handlers: [
    /*
    projectListHandler,
    projectCreateHandler,
    projectUpdateHandler,
    projectDeleteHandler,
    */
  ],
  defaultHandler: defaultHandler,
};
