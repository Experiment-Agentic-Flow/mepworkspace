import { DevExtremeModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveUserComponent } from './active-user.component';
import { of } from 'rxjs';
import { AuthState } from '@hcworkspace/persist';

describe('HeaderComponent', () => {
  let component: ActiveUserComponent;
  let fixture: ComponentFixture<ActiveUserComponent>;
  let storeStub: Store<{ auth: AuthState }>;

  const authState : AuthState = {
    token: null,
    accessToken: null,
    authenticated: true
  };

  beforeEach(async(() => {

    storeStub = <any>{ select() { return of(authState); }, dispatch() {} };

    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ActiveUserComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ActiveUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
