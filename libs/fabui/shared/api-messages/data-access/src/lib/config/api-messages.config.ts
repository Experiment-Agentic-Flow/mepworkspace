import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiMessage, ApiMessageDelivery } from '@hcworkspace/fabui/shared/api-messages/models';

export interface ApiMessageHandlerRule {
  match: (message: ApiMessage) => boolean;
  delivery: ApiMessageDelivery;
  requireConfirmation?: boolean;
  confirmText?: string;
  cancelText?: string;
  toastDurationMs?: number;
}

@Injectable()
export class ApiMessagesDataAccessConfig {
  defaultContext = 'api';
  ignoreStatuses: number[] = [];
  ignoreUrls: Array<string | RegExp> = [];
  handlers: ApiMessageHandlerRule[] = [];
  defaultHandler: ApiMessageHandlerRule = {
    match: () => true,
    delivery: 'toast',
  };
  mapHttpError?: (error: HttpErrorResponse, request: HttpRequest<unknown>) => ApiMessage | null;
  mapHttpSuccess?: (response: HttpResponse<unknown>, request: HttpRequest<unknown>) => ApiMessage | null;
}
