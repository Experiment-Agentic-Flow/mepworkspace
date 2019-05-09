import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiveUserComponent } from './active-user.component';
import { empty } from 'rxjs';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import * as dialog from 'devextreme/ui/dialog';

describe('HeaderComponent', () => {
  let component: ActiveUserComponent;
  let fixture: ComponentFixture<ActiveUserComponent>;

  beforeEach(async(() => {
    const authFacadeStub = {
      get isAuthenticated$() { return empty(); },
      get userName$() { return empty(); },
      logout() {}
    };
    const customerFacadeStub = {
      get selectedCustomer$() { return empty(); }
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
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

  it('should log out', () => {
    spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(true));
    const stub = TestBed.get(AuthFacade);
    spyOn(stub, 'logout');

    component.logout();
  })

  it('should invert popupvisible', () => {
    this.popupVisible = true;
    fixture.detectChanges();
    component.togglePopover();
//    expect(component.popupVisible).toBeFalsy();
  })
});
