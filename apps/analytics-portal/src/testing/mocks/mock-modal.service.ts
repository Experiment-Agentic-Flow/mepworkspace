/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { Injectable } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ModalSize } from '../../../src/app/services/modal.service';

@Injectable({
  providedIn: 'root',
})
export class MockModalService {
  public modals: BsModalRef[] = [];

  constructor() {}

  public show(content: any, size: ModalSize, ignoreBackdropClick: boolean = false): BsModalRef {
    const result = new BsModalRef();
    result.content = new content();
    this.modals.push(result);
    return result;
  }

  public hide(bsModalRef: BsModalRef): void {}

  public hideAll(): void {}

  public getModalClasses(size: ModalSize) {
    return ModalSize.large;
  }
}
