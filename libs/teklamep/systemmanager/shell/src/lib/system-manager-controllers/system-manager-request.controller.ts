/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

// When making changes on this class, make sure they are synced with the controllers from the client project.
@Injectable({
  providedIn: 'root',
})
export class SystemManagerRequestController {
  constructor(private readonly messageHandler: DotNetRequestMessageService) {}

  /**
   * Gets system properties
   * @returns system properties
   */
  public getSystemProperties(): string {
    return this.messageHandler.sendRequest('getSystemProperties');
  }

  /**
   * Gets selected dicipline
   * @returns selected dicipline
   */
  public getSelectedDicipline(): string {
    return this.messageHandler.sendRequest('getSelectedDiscipline');
  }

  /**
   * Gets access token
   * @returns  access token
   */
  public getAccessToken(): string {
    return this.messageHandler.sendRequest('getAccessToken');
  }

  /**
   * Gets the user consent
   * @returns  consent
   */
  public getConsent(): string {
    return this.messageHandler.sendRequest('getConsent');
  }

  /**
   * Closes window
   */
  public closeWindow(output: string) {
    this.messageHandler.sendRequest('closeWindow', [output]);
  }
}
