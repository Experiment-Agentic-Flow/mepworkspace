/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedUiShareSocialMediaModule } from './shared-ui-share-social-media.module';

describe('SharedUiShareSocialMediaModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedUiShareSocialMediaModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedUiShareSocialMediaModule).toBeDefined();
  });
});
