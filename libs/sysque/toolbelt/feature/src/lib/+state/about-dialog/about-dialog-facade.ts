/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IAboutDialogFacade } from '../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { GlobalConstants } from '../../constants/global-constants';
import { Observable, from } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AboutDialogFacade implements IAboutDialogFacade {
  constructor(public messageHandler: DotNetRequestMessageService) {}

  closeWindow(): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.OnCloseWindow);
  }

  getUserData(nameOfRequest: string): Observable<any> {
    return from<Promise<any>>(this.messageHandler.sendRequestAsync(nameOfRequest));
  }
}
