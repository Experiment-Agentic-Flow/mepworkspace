import { HttpContext, HttpContextToken } from '@angular/common/http';

export const API_MESSAGES_CONTEXT = new HttpContextToken<string | null>(() => null);

export const withApiMessagesContext = (context: string): HttpContext =>
  new HttpContext().set(API_MESSAGES_CONTEXT, context);
