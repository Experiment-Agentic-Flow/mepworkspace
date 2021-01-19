/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { SystemManagerRequestController } from '../system-manager-controllers/system-manager-request.controller';

@Injectable({
  providedIn: 'root'
})
export class WindowHandlerService {
  constructor(private readonly controller: SystemManagerRequestController) {}

  closeWindow(output: string) {
    this.controller.closeWindow(output);
  }
}
