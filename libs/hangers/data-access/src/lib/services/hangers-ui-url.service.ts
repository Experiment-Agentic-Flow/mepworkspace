/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HangersUiUrlService {
  constructor() {}

  // public createElementsUrl(sessionId: string, offset: number, limit: number): string {
  //   return this.createBaseUrl(sessionId) + '?offset=' + offset + '&limit=' + limit;
  // }

  // public createElementUrl(sessionId: string, elementId: number): string {
  //   return this.createBaseUrl(sessionId) + elementId;
  // }

  // private createBaseUrl(sessionId: string): string {
  //   return 'sessions/' + sessionId + '/elements/';
  // }
}
