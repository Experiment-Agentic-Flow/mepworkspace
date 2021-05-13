import { MockComponent } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { storeStub } from 'apps/livecount/stubs/angularStubs';
import { TestBed } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { NavHeaderComponent } from './nav-header/nav-header.component';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { of } from 'rxjs';

const notificationsFacadeStub: NotificationsFacade = <any>{
  notificationsStatus$: of(),
};

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent, MockComponent(NavHeaderComponent)],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: NotificationsFacade, useFactory: () => notificationsFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'livecount'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('livecount');
  });
});
