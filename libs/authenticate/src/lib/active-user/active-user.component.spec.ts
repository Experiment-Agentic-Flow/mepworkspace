import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiveUserComponent } from './active-user.component';
import { empty } from 'rxjs';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DxPopoverModule } from 'devextreme-angular';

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
});
