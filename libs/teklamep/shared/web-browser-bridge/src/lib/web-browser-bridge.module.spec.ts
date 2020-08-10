/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { WebBrowserBridgeModule } from './web-browser-bridge.module';

describe('WebBrowserBridgeModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [WebBrowserBridgeModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(WebBrowserBridgeModule).toBeDefined();
  });
});
