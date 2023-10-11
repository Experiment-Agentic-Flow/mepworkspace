/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { ViewContainerRef } from '@angular/core';
import { SysquePopupAdDirective } from './sysque-popup-adDirective';

describe('SysquePopupAdDirective', () => {
  it('should create an instance', () => {
    const viewContainerRefMock = <ViewContainerRef>{};

    const directive = new SysquePopupAdDirective(viewContainerRefMock);
    expect(directive).toBeTruthy();
  });
});
