import { WritableSignal, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { CanvasSettings, PolarSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { PolarSettingsComponent } from './polar-settings.component';

describe('PolarSettingsComponent', () => {
  let component: PolarSettingsComponent;
  let fixture: ComponentFixture<PolarSettingsComponent>;
  let sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade;
  let userSettingsApi: UserSettingsApi;
  let canvasSettingsSignal: WritableSignal<CanvasSettings>;

  const initialPolarSettings: PolarSettings = {
    polarCountEnabled: true,
    angleInterval: 45,
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    canvasSettingsSignal = signal<CanvasSettings>({
      polarSettings: initialPolarSettings,
    } as CanvasSettings);

    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      canvasSettings: canvasSettingsSignal,
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        PolarSettingsComponent,
      ],
      providers: [
        { provide: SharedUserCompanySettingsFacade, useValue: sharedUserCompanySettingsFacade },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(PolarSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create when component is initialized', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should initialize form values when facade has initial polar settings', () => {
    createComponent();

    expect(component.polarSettingsForm.controls.polarCountEnabled.value).toBe(true);
    expect(component.polarSettingsForm.controls.angleInterval.value).toBe(45);
  });

  it('should update form values when facade polar settings change', () => {
    createComponent();

    canvasSettingsSignal.set({
      ...canvasSettingsSignal(),
      polarSettings: {
        polarCountEnabled: false,
        angleInterval: 30,
      },
    } as CanvasSettings);
    fixture.detectChanges();

    expect(component.polarSettingsForm.controls.polarCountEnabled.value).toBe(false);
    expect(component.polarSettingsForm.controls.angleInterval.value).toBe(30);
  });

  it('should call updateUserSettings when form values change after debounce period', fakeAsync(() => {
    createComponent();

    component.polarSettingsForm.controls.polarCountEnabled.setValue(false);
    component.polarSettingsForm.controls.angleInterval.setValue(15);

    tick(499);
    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();

    tick(1);
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
      'canvasSettings.polarSettings',
      {
        polarCountEnabled: false,
        angleInterval: 15,
      },
      {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      }
    );
  }));

  it('should not call updateUserSettings when polarCountEnabled is set from facade on init', fakeAsync(() => {
    createComponent();

    tick(600);

    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
  }));

  it('should call updateUserSettings with polarCountEnabled true when it is toggled on', fakeAsync(() => {
    canvasSettingsSignal.set({
      ...canvasSettingsSignal(),
      polarSettings: {
        polarCountEnabled: false,
        angleInterval: 22.5,
      },
    } as CanvasSettings);

    createComponent();

    component.polarSettingsForm.controls.polarCountEnabled.setValue(true);

    tick(500);

    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
      'canvasSettings.polarSettings',
      {
        polarCountEnabled: true,
        angleInterval: 22.5,
      },
      {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      }
    );
  }));

  it('should expose six polar options when component is created', () => {
    createComponent();

    expect(component.polarOptions).toHaveLength(6);
    expect(component.polarOptions.some((option) => option.value === 90 && option.degreeLabel === '90°')).toBe(true);
  });

  it('should toggle isPolarMenuOpen when togglePolarMenu is called', () => {
    createComponent();
    const event = new MouseEvent('click');
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');

    expect(component.isPolarMenuOpen()).toBe(false);

    component.togglePolarMenu(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    expect(component.isPolarMenuOpen()).toBe(true);

    component.togglePolarMenu(event);

    expect(component.isPolarMenuOpen()).toBe(false);
  });

  it('should update angle interval form value and close menu when selectPolarOption is called', () => {
    createComponent();
    component.isPolarMenuOpen.set(true);

    const option = component.polarOptions[2]; // 22.5°
    component.selectPolarOption(option);

    expect(component.polarSettingsForm.controls.angleInterval.value).toBe(22.5);
    expect(component.isPolarMenuOpen()).toBe(false);
  });

  it('should close polar menu when closePolarMenu is called with an outside click', () => {
    createComponent();
    component.isPolarMenuOpen.set(true);

    const outsideElement = document.createElement('div');
    const event = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: outsideElement });

    component.closePolarMenu(event);

    expect(component.isPolarMenuOpen()).toBe(false);
  });

  it('should not close polar menu when closePolarMenu is called with a click inside the component', () => {
    createComponent();
    component.isPolarMenuOpen.set(true);

    const insideElement = fixture.nativeElement;
    const event = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: insideElement });

    component.closePolarMenu(event);

    expect(component.isPolarMenuOpen()).toBe(true);
  });

  it('should return first polar option as fallback when angleInterval does not match any option', () => {
    createComponent();

    component.polarSettingsForm.controls.angleInterval.setValue(99);

    expect(component.selectedPolarOption).toBe(component.polarOptions[0]);
  });

  it('should not call updatePolarSettingsForm when polarSettings is undefined', fakeAsync(() => {
    canvasSettingsSignal.set({ polarSettings: undefined } as CanvasSettings);
    createComponent();

    tick(600);

    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
  }));
});
