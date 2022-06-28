/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Injectable } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ModalSize } from './modal.service';

@Injectable({
  providedIn: 'root',
})
export class MockModalService {
  public modals: BsModalRef[] = [];

  constructor() {}

  public show(content: any, size: ModalSize, ignoreBackdropClick: boolean = false): BsModalRef {
    return {} as BsModalRef;
  }

  public hide(bsModalRef: BsModalRef): void {}

  public hideAll(): void {}

  public getModalClasses(size: ModalSize) {
    return ModalSize.large;
  }
}
