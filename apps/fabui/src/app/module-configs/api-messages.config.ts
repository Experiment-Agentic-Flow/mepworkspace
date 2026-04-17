import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import {
  ApiMessageHandlerRule,
  ApiMessagesDataAccessConfig,
  API_MESSAGES_CONTEXT,
} from '@hcworkspace/fabui/shared/api-messages/data-access';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/model';

const projectListErrorHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'error' && message.context === 'projects.project-list',
  delivery: 'toast',
  toastDurationMs: 3000,
};

const projectCreateErrorHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'error' && message.context === 'projects.project-create',
  delivery: 'modal',
};

const projectCreateSuccessHandler: ApiMessageHandlerRule = {
  match: (message) => message.statusCode === 201 && message.context === 'projects.project-create',
  delivery: 'toast',
  toastDurationMs: 3000,
};

const projectUpdateErrorHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'error' && message.context === 'projects.project-update',
  delivery: 'modal',
};

const projectUpdateSuccessHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'success' && message.context === 'projects.project-update',
  delivery: 'toast',
  toastDurationMs: 3000,
};

const projectDeleteErrorHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'error' && message.context === 'projects.project-delete',
  delivery: 'modal',
};

const projectDeleteSuccessHandler: ApiMessageHandlerRule = {
  match: (message) => message.statusCode === 204 && message.context === 'projects.project-delete',
  delivery: 'toast',
  toastDurationMs: 3000,
};

/*
const confirmModalHandler: ApiMessageHandlerRule = {
  match: (message) => message.context === 'confirm',
  delivery: 'modal',
  requireConfirmation: true,
  confirmText: 'Confirm',
  cancelText: 'Cancel',
};

const errorModalHandler: ApiMessageHandlerRule = {
  match: (message) => message.kind === 'error' && message.context !== 'projects.project-list',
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
  mapHttpSuccess: (response: HttpResponse<unknown>, request: HttpRequest<unknown>): ApiMessage | null => {
    const context = request.context.get(API_MESSAGES_CONTEXT) ?? 'api';
    const status = response.status;

    const contextMessages: Record<string, Partial<Record<number, { title: string; message: string }>>> = {
      'projects.project-create': {
        201: { title: 'Project created', message: 'Your project was created successfully.' },
      },
      'projects.project-update': {
        200: { title: 'Project updated', message: 'Your changes were saved.' },
        204: { title: 'Project updated', message: 'Your changes were saved.' },
      },
      'projects.project-delete': {
        200: { title: 'Project deleted', message: 'The project was deleted.' },
        204: { title: 'Project deleted', message: 'The project was deleted.' },
      },
    };

    const matched = contextMessages[context]?.[status] ?? null;
    if (!matched) {
      return null;
    }

    return {
      id: `api-msg-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      kind: 'success',
      title: matched.title,
      message: matched.message,
      context,
      createdAt: Date.now(),
      source: 'http',
      statusCode: status,
      raw: response.body,
    };
  },
  mapHttpError: (error: HttpErrorResponse, request: HttpRequest<unknown>): ApiMessage | null => {
    const payload = error.error as { title?: string; detail?: string } | string | null | undefined;
    const hasApiMessage =
      typeof payload === 'string'
        ? payload.trim().length > 0
        : !!payload && (typeof payload.title === 'string' || typeof payload.detail === 'string');

    if (hasApiMessage) {
      return null;
    }

    const context = request.context.get(API_MESSAGES_CONTEXT) ?? 'api';
    const status = error.status;

    const contextMessages: Record<string, Partial<Record<number, { title: string; message: string }>>> = {
      'projects.project-list': {
        404: { title: 'Projects not found', message: 'Could not find any projects.' },
        500: { title: 'Project list failed', message: 'Could not load the projects list.' },
      },
      'projects.project-create': {
        400: { title: 'Project create failed', message: 'Please review the form and try again.' },
        409: { title: 'Duplicate project', message: 'A project with that name already exists.' },
        500: { title: 'Project create failed', message: 'Could not create the project.' },
      },
      'projects.project-update': {
        400: { title: 'Project update failed', message: 'Please review the form and try again.' },
        404: { title: 'Project not found', message: 'This project no longer exists.' },
        409: { title: 'Update conflict', message: 'The project was updated elsewhere. Please refresh.' },
        500: { title: 'Project update failed', message: 'Could not update the project.' },
      },
      'projects.project-delete': {
        404: { title: 'Project not found', message: 'This project no longer exists.' },
        409: { title: 'Delete blocked', message: 'This project cannot be deleted right now.' },
        500: { title: 'Project delete failed', message: 'Could not delete the project.' },
      },
      'projects.get-tc-projects': {
        500: { title: 'Trimble Connect projects list failed', message: 'Could not load TC projects.' },
      },
    };

    const matched = contextMessages[context]?.[status] ?? null;
    if (!matched) {
      return null;
    }

    return {
      id: `api-msg-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      kind: 'error',
      title: matched.title,
      message: matched.message,
      context,
      createdAt: Date.now(),
      source: 'app',
      statusCode: status,
      raw: error.error,
    };
  },
  handlers: [
    projectListErrorHandler,
    projectCreateErrorHandler,
    projectCreateSuccessHandler,
    projectUpdateErrorHandler,
    projectUpdateSuccessHandler,
    projectDeleteErrorHandler,
    projectDeleteSuccessHandler,
  ],
  defaultHandler: defaultHandler,
};
