/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, async } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TeklamepSystemmanagerShellModule } from '@hcworkspace/teklamep/systemmanager/shell';

describe('AppComponent', () => {
  let app: AppComponent;
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSystemmanagerShellModule],
      declarations: [AppComponent]
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    app = fixture.debugElement.componentInstance;
  }));

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  it(`should have as title 'systemmanager'`, () => {
    expect(app.title).toEqual('systemmanager');
  });

  it('should prevent right click', () => {
    const event = {
      preventDefault(){}
    };
    spyOn(event, "preventDefault").and.callThrough();

    app.onRightClick(event);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
  });
});
