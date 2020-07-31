/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TeklamepSystemmanagerShellModule } from '@hcworkspace/teklamep/systemmanager/shell';

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSystemmanagerShellModule],
      declarations: [AppComponent]
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'systemmanager'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app.title).toEqual('systemmanager');
  });
});
