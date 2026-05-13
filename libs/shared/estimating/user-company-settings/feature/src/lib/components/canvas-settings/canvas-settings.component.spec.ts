import { CommonModule } from '@angular/common';
import { WritableSignal, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  CanvasSettings,
  PointTexts,
  SegmentLengths,
  VerticalLengths,
  verticalLength,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxNumberBoxModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { ColorPickerModule } from 'ngx-color-picker';
import { MaximumZoomLevelComponent } from '../maximum-zoom-level/maximum-zoom-level.component';
import { PolarSettingsComponent } from '../polar-settings/polar-settings.component';
import { CanvasSettingsComponent } from './canvas-settings.component';

describe('CanvasSettingsComponent', () => {
  let component: CanvasSettingsComponent;
  let fixture: ComponentFixture<CanvasSettingsComponent>;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade;
  let userSettingsApi: UserSettingsApi;
  let canvasSettingsSignal: WritableSignal<CanvasSettings>;

  const initialCanvasSettings: CanvasSettings = {
    verticalLength: verticalLength.adder,
    adderValue: 10,
    showOnCanvas: true,
    showSegmentLength: SegmentLengths.showWhenSelected,
    showVerticalLength: VerticalLengths.showAlways,
    showPointText: PointTexts.showAlways,
    showOutline: true,
    outlineColor: '#fbad26',
    strokeWidth: 3,
    unlinkedTakeoffOpacity: 40,
    maxZoomLevel: 5,
    crossHairEnabled: false,
    polarModeEnabled: false,
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    canvasSettingsSignal = signal<CanvasSettings>(initialCanvasSettings);

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      addersElevation: signal(true),
    });

    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      canvasSettings: canvasSettingsSignal,
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        MockModule(CommonModule),
        MockModule(ReactiveFormsModule),
        MockModule(DxNumberBoxModule),
        MockModule(ColorPickerModule),
        MockModule(SharedUserInterfaceToggleButtonModule),
        MockComponent(MaximumZoomLevelComponent),
        MockComponent(PolarSettingsComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [CanvasSettingsComponent],
      providers: [
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: SharedUserCompanySettingsFacade, useValue: sharedUserCompanySettingsFacade },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(CanvasSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create when component is initialized', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should initialize form from facade canvas settings', () => {
    createComponent();

    expect(component.canvasSettingsForm.controls.verticalLength.value).toBe(verticalLength.adder);
    expect(component.canvasSettingsForm.controls.adderValue.value).toBe(10);
    expect(component.canvasSettingsForm.controls.strokeWidth.value).toBe(3);
    expect(component.canvasSettingsForm.controls.unlinkedTakeoffOpacity.value).toBe(40);
    expect(component.canvasSettingsForm.controls.strokeWidth.enabled).toBe(true);
  });

  it('should update form values when facade canvas settings change', () => {
    createComponent();

    canvasSettingsSignal.set({
      ...canvasSettingsSignal(),
      verticalLength: verticalLength.elevation,
      adderValue: 6,
      strokeWidth: 4,
      showOutline: false,
    });
    fixture.detectChanges();

    expect(component.canvasSettingsForm.controls.verticalLength.value).toBe(verticalLength.elevation);
    expect(component.canvasSettingsForm.controls.adderValue.value).toBe(6);
    expect(component.canvasSettingsForm.controls.adderValue.disabled).toBe(true);
    expect(component.canvasSettingsForm.controls.strokeWidth.value).toBe(4);
    expect(component.canvasSettingsForm.controls.strokeWidth.disabled).toBe(true);
  });

  it('should not call updateUserSettings when form is updated from facade', fakeAsync(() => {
    createComponent();

    canvasSettingsSignal.set({
      ...canvasSettingsSignal(),
      showPointText: PointTexts.showNever,
    });
    fixture.detectChanges();

    tick(1200);

    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
  }));

  it('should call updateUserSettings when form value changes after debounce period', fakeAsync(() => {
    createComponent();

    component.canvasSettingsForm.controls.showPointText.setValue(PointTexts.showNever);

    tick(999);
    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();

    tick(1);
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
      'canvasSettings',
      expect.objectContaining({
        showPointText: PointTexts.showNever,
      }),
      {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      }
    );
  }));

  it('should call updateUserSettings when unlinkedTakeoffOpacity changes after debounce period', fakeAsync(() => {
    createComponent();

    component.canvasSettingsForm.controls.unlinkedTakeoffOpacity.setValue(87);

    tick(999);
    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();

    tick(1);
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
      'canvasSettings',
      expect.objectContaining({
        unlinkedTakeoffOpacity: 87,
      }),
      {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      }
    );
  }));

  it('should not call updateUserSettings when form is invalid', fakeAsync(() => {
    createComponent();

    component.canvasSettingsForm.controls.strokeWidth.setValue(0);

    tick(1000);

    expect(component.canvasSettingsForm.invalid).toBe(true);
    expect(userSettingsApi.updateUserSettings).not.toHaveBeenCalled();
  }));

  it('should disable adder value when vertical length changes to elevation', () => {
    createComponent();

    component.canvasSettingsForm.controls.verticalLength.setValue(verticalLength.elevation);
    component.canvasSettingsForm.controls.adderValue.setValue(0);
    component.onVerticalLengthChange();

    expect(component.canvasSettingsForm.controls.adderValue.disabled).toBe(true);
    expect(component.canvasSettingsForm.controls.adderValue.value).toBe(0);
  });

  it('should keep existing adder value when changing vertical length to elevation', () => {
    createComponent();

    component.canvasSettingsForm.controls.adderValue.setValue(5);
    component.canvasSettingsForm.controls.verticalLength.setValue(verticalLength.elevation);
    component.onVerticalLengthChange();

    expect(component.canvasSettingsForm.controls.adderValue.disabled).toBe(true);
    expect(component.canvasSettingsForm.controls.adderValue.value).toBe(5);
  });

  it('should enable adder value when vertical length changes to adder', () => {
    createComponent();

    component.canvasSettingsForm.controls.adderValue.disable();
    component.canvasSettingsForm.controls.verticalLength.setValue(verticalLength.adder);
    component.onVerticalLengthChange();

    expect(component.canvasSettingsForm.controls.adderValue.enabled).toBe(true);
  });

  it('should enable stroke width and persist showOutline when outline is toggled on', () => {
    createComponent();

    component.setIsShowOutlineToggled({ value: true });

    expect(component.canvasSettingsForm.controls.strokeWidth.enabled).toBe(true);
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
      'canvasSettings',
      expect.objectContaining({
        showOutline: true,
      }),
      {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      }
    );
  });

  it('should disable stroke width and persist showOutline when outline is toggled off', () => {
    createComponent();

    component.setIsShowOutlineToggled({ value: false });

    expect(component.canvasSettingsForm.controls.strokeWidth.disabled).toBe(true);
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(
      'canvasSettings',
      expect.objectContaining({
        showOutline: false,
      }),
      {
        success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
        error: 'settings.canvasSettings.updateUserAppSettingsError',
      }
    );
  });

  it('should hide adder and vertical length sections when addersElevation feature is disabled', () => {
    jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));
    createComponent();

    const adderValueInput = fixture.nativeElement.querySelector('#adderValue');
    expect(adderValueInput).toBeNull();
  });

  it('should not reset form when updateCanvasSettingsForm receives undefined', () => {
    createComponent();

    const resetSpy = jest.spyOn(component.canvasSettingsForm, 'reset');

    component['updateCanvasSettingsForm'](undefined);

    expect(resetSpy).not.toHaveBeenCalled();
  });
});
