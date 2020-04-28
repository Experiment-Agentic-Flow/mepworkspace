/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUiLightboxModule } from './shared-ui-lightbox.module';
import { LightboxModule } from 'ngx-lightbox';
import { LightboxComponent } from './components/lightbox/lightbox.component';

describe('SharedUiLightboxModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUiLightboxModule, LightboxModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUiLightboxModule).toBeDefined();
  });
});
