/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, waitForAsync, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TeklamepSystemmanagerShellModule } from '@hcworkspace/teklamep/systemmanager/shell';
import { StoreModule } from '@ngrx/store';
import { environment } from '../environments/environment';
import { EffectsModule } from '@ngrx/effects';

describe('AppComponent', () => {
  let app: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TeklamepSystemmanagerShellModule, EffectsModule.forRoot([]), StoreModule.forRoot([])],
        declarations: [AppComponent],
        providers: [
          {
            provide: 'trimbleIdentityUrl',
            useValue: environment.trimbleIdentityUrl,
          },
          { provide: 'gainsightKey', useValue: environment.gainsightKey },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    app = fixture.debugElement.componentInstance;
  });

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  it(`should have as title 'systemmanager'`, () => {
    expect(app.title).toEqual('systemmanager');
  });

  it('test right click event', () => {
    const event = { preventDefault: () => {} };
    const spy = spyOn(event, 'preventDefault');

    app.onRightClick(event);

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
