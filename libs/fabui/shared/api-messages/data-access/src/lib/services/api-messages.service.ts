import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  ApiMessage,
  ApiMessageKind,
  ApiMessageOptions,
  ValidationProblemDetails,
} from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesFacade } from '../+state/api-messages.facade';
import { API_MESSAGES_CONTEXT } from '../config/api-messages.context';
import { ApiMessageHandlerRule, ApiMessagesDataAccessConfig } from '../config/api-messages.config';

@Injectable({
  providedIn: 'root',
})
export class ApiMessagesService {
  private readonly facade = inject(ApiMessagesFacade);
  private readonly config = inject(ApiMessagesDataAccessConfig);

  publish(message: ApiMessage): void {
    const normalized = this.applyHandling(message);
    if (!normalized) {
      return;
    }

    const dedupeKey = normalized.options?.dedupeKey;
    if (dedupeKey && this.facade.hasDedupeKey(dedupeKey)) {
      return;
    }

    this.facade.publish(normalized);
  }

  publishKind(kind: ApiMessageKind, message: string, title?: string, options?: ApiMessageOptions): void {
    this.publish({
      id: this.createId(),
      kind,
      title,
      message,
      context: options?.context,
      options,
      createdAt: Date.now(),
      source: 'app',
    });
  }

  fromHttpError(error: HttpErrorResponse, request: HttpRequest<unknown>): ApiMessage | null {
    if (this.shouldIgnoreError(error, request)) {
      return null;
    }

    if (this.config.mapHttpError) {
      const mapped = this.config.mapHttpError(error, request);
      if (mapped) {
        return mapped;
      }
    }

    const payload = this.normalizeErrorPayload(error);
    const context = request.context.get(API_MESSAGES_CONTEXT) ?? this.config.defaultContext;
    const stringPayload = typeof error.error === 'string' ? error.error : null;
    const details = this.extractErrors(payload);
    const title = payload?.title || error.statusText || 'Request failed';
    const detailMessage = payload?.detail || stringPayload || this.coerceString(payload) || error.message || title;

    return {
      id: this.createId(),
      kind: 'error',
      title: title || undefined,
      message: detailMessage,
      details: details ?? undefined,
      context,
      createdAt: Date.now(),
      source: 'http',
      statusCode: error.status,
      raw: error.error,
    };
  }

  fromHttpSuccess(response: HttpResponse<unknown>, request: HttpRequest<unknown>): ApiMessage | null {
    if (!this.config.mapHttpSuccess) {
      return null;
    }

    return this.config.mapHttpSuccess(response, request);
  }

  private applyHandling(message: ApiMessage): ApiMessage | null {
    const context = message.context ?? this.config.defaultContext;
    const normalizedMessage = {
      ...message,
      context,
    };

    const handler = this.resolveHandler(normalizedMessage);
    if (!handler) {
      return null;
    }

    const options = {
      ...(message.options ?? {}),
      delivery: handler.delivery ?? message.options?.delivery,
      requireConfirmation: handler.requireConfirmation ?? message.options?.requireConfirmation,
      confirmText: handler.confirmText ?? message.options?.confirmText,
      cancelText: handler.cancelText ?? message.options?.cancelText,
      toastDurationMs: handler.toastDurationMs ?? message.options?.toastDurationMs,
      context,
    } as ApiMessageOptions;

    return {
      ...normalizedMessage,
      context: options.context,
      options,
    };
  }

  private resolveHandler(message: ApiMessage): ApiMessageHandlerRule | null {
    const handlers = this.config.handlers ?? [];
    for (const handler of handlers) {
      if (handler.match(message)) {
        return handler;
      }
    }

    return this.config.defaultHandler ?? null;
  }

  private shouldIgnoreError(error: HttpErrorResponse, request: HttpRequest<unknown>): boolean {
    const ignoreStatuses = this.config.ignoreStatuses ?? [];
    if (ignoreStatuses.includes(error.status)) {
      return true;
    }

    const ignoreUrls = this.config.ignoreUrls ?? [];
    if (ignoreUrls.length > 0 && this.isUrlIgnored(request.url, ignoreUrls)) {
      return true;
    }

    return false;
  }

  private isUrlIgnored(url: string, ignoreUrls: Array<string | RegExp>): boolean {
    return ignoreUrls.some((entry) => {
      if (typeof entry === 'string') {
        return url.includes(entry);
      }
      return entry.test(url);
    });
  }

  private normalizeErrorPayload(error: HttpErrorResponse): ValidationProblemDetails | null {
    const payload = error.error;
    if (!payload || typeof payload !== 'object') {
      return null;
    }

    const errors = (payload as ValidationProblemDetails).errors;
    if (errors && typeof errors === 'object') {
      return payload as ValidationProblemDetails;
    }

    if ('title' in (payload as Record<string, unknown>) || 'detail' in (payload as Record<string, unknown>)) {
      return payload as ValidationProblemDetails;
    }

    return null;
  }

  private extractErrors(payload: ValidationProblemDetails | null): Record<string, string[]> | null {
    if (!payload?.errors || typeof payload.errors !== 'object') {
      return null;
    }

    const entries = Object.entries(payload.errors)
      .filter(([, value]) => Array.isArray(value))
      .map(([key, value]) => [key, (value as string[]).map(String)] as const);

    if (entries.length === 0) {
      return null;
    }

    return entries.reduce<Record<string, string[]>>((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {});
  }

  private coerceString(payload: ValidationProblemDetails | null): string | null {
    if (!payload) {
      return null;
    }

    const detail = payload.detail ?? '';
    return typeof detail === 'string' ? detail : null;
  }

  private createId(): string {
    return `api-msg-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
