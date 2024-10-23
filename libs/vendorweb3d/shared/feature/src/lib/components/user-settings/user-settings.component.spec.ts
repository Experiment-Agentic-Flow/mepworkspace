import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserSettingsComponent } from './user-settings.component';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(async () => {
    const mepAuthenticateFacadeMock = {
      userName$: of('Sean Roanan'),
      userEmail$: of('sean.roanan@example.com'),
      logout: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [UserSettingsComponent],
      imports: [DxPopupModule, DxButtonModule],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSettingsComponent);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct user initials', () => {
    component.userName = 'Sean Roanan';
    fixture.detectChanges();
    expect(component.userNameInitials).toBe('SR');
  });

  it('should toggle visibility', () => {
    expect(component.isVisible).toBe(false);
    component.toggle();
    expect(component.isVisible).toBe(true);  
    component.toggle();
    expect(component.isVisible).toBe(false); 
  });

  it('should set userName from userName$ observable', () => {
    expect(component.userName).toBe('Sean Roanan');
  });

  it('should call logout method from facade', () => {
    component.logout();
    expect(mepAuthenticateFacade.logout).toHaveBeenCalled();
  });

  it('should set userEmail$ observable', () => {
    component.ngOnInit();
    component.userEmail$.subscribe(email => {
      expect(email).toBe('sean.roanan@example.com');
    });
  });
});
