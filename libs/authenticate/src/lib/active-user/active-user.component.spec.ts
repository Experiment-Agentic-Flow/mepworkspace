import { DevExtremeModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveUserComponent } from './active-user.component';
import { of, empty } from 'rxjs';
import { AuthState, AuthFacade } from '@hcworkspace/persist';
import { CustomerFacade } from '@hcworkspace/license';

describe('HeaderComponent', () => {
  let component: ActiveUserComponent;
  let fixture: ComponentFixture<ActiveUserComponent>;

  beforeEach(async(() => {
    const authFacadeStub = {
      get isAuthenticated$() { return empty(); },
      get userName$() { return empty(); }
    };
    const customerFacadeStub = { 
      get selectedCustomer$() { return empty(); }
    };

    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ActiveUserComponent],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub},
        { provide: AuthFacade, useFactory: () => authFacadeStub }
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
