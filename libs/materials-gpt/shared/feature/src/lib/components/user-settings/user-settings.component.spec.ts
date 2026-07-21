import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { UserSettingsComponent } from './user-settings.component';
import { of } from 'rxjs';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let profileBtnMock: any;

  beforeEach(async () => {
    const mepAuthenticateFacadeMock = {
      userName$: of('Sean Roanan'),
      userEmail$: of('sean.roanan@example.com'),
      logout: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DxPopupModule, DxButtonModule, UserSettingsComponent],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSettingsComponent);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    component = fixture.componentInstance;
    // Mock the profileBtn ViewChild
    profileBtnMock = { nativeElement: {} };
    component.profileBtn = profileBtnMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have isMini default to false', () => {
    expect(component.isMini).toBe(false);
  });

  it('should toggle visibility and set popup position (full)', () => {
    component.isMini = false;
    // Ensure profileBtn is set before toggle
    const btnMock = { nativeElement: {} };
    component.profileBtn = btnMock;
    expect(component.isVisible).toBe(false);
    component.toggle();
    expect(component.isVisible).toBe(true);
    expect(component.popupPosition.of).toBe(btnMock.nativeElement);
    expect(component.popupPosition.offset).toBe(component.popupOffset);
    component.toggle();
    expect(component.isVisible).toBe(false);
  });

  it('should toggle visibility and set popup position (mini)', () => {
    component.isMini = true;
    component.isVisible = false;
    const btnMock = { nativeElement: {} };
    component.profileBtn = btnMock;
    component.toggle();
    expect(component.isVisible).toBe(true);
    expect(component.popupPosition.offset).toBe(component.popupOffsetMini);
  });

  it('should set userName from userName$ observable', () => {
    expect(component.userName).toBe('Sean Roanan');
  });

  it('should call logout method from facade', () => {
    component.logout();
    expect(mepAuthenticateFacade.logout).toHaveBeenCalled();
  });

  it('should set userEmail$ observable', (done) => {
    component.ngOnInit();
    component.userEmail$.subscribe((email) => {
      expect(email).toBe('sean.roanan@example.com');
      done();
    });
  });

  it('should hide popup on onHidden()', () => {
    component.isVisible = true;
    component.onHidden();
    expect(component.isVisible).toBe(false);
  });

  it('should update popup offset when isMini changes', () => {
    component.isMini = false;
    component.toggle();
    expect(component.popupPosition.offset).toBe(component.popupOffset);
    component.isMini = true;
    component.toggle();
    expect(component.popupPosition.offset).toBe(component.popupOffsetMini);
  });
});
