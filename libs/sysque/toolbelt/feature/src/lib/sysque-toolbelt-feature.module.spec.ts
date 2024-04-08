/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { waitForAsync, TestBed } from '@angular/core/testing';
import { SysqueToolbeltFeatureModule } from './sysque-toolbelt-feature.module';

describe('SysqueToolbeltFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SysqueToolbeltFeatureModule],
    }).compileComponents();
  }));

  
  it('should have a module definition', () => {
    expect(SysqueToolbeltFeatureModule).toBeDefined();
  });
});