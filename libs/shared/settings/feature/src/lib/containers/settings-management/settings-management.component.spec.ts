import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { SettingsManagementComponent } from './settings-management.component';
import { SharedSettingsFacade} from '@hcworkspace/shared/settings/data-access';
import { CanvasSettings, PolarSettings } from '@hcworkspace/data-models/estimate-models';


describe('SettingsManagementComponent', () => {
  let component: SettingsManagementComponent;
  let fixture: ComponentFixture<SettingsManagementComponent>;
  @Component({ selector: 'mep-user-settings', template: '' })
  class MockUserSettingsManagementComponent {
    @Input() userSettingsViewModel;
    @Output() userSettingSavedEvent: EventEmitter<any> = new EventEmitter<any>();
  }
  const settingsData: { canvasSettings: CanvasSettings, polarSettings: PolarSettings } = {
    canvasSettings: {
      verticalLength: '',
      adderValue: 0,
      showOnCanvas: true
    },
    polarSettings: {
      polarCountEnabled: true,
      angleInterval: 45
    }
  }
  beforeEach(async () => {
    const sharedSettingsFacadeStub = <any>{
      canvasSettings$: of(''),
      polarSettings$: of(''),
      saveUserSettings() { }
    };
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule
      ],
      declarations: [SettingsManagementComponent, MockUserSettingsManagementComponent],
      providers: [

        { provide: SharedSettingsFacade, useFactory: () => sharedSettingsFacadeStub },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('user settings form changes', () => {
    it('should call userSettings from application settings and get data', () => {
      component.canvasSettingsData = settingsData.canvasSettings;

      const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
      sharedSettingsFacade.canvasSettings$ = of(settingsData.canvasSettings);
      expect(component. canvasSettingsData.showOnCanvas).toBe(true);
    });

    it('should call userSettings from application settings and getting no data so  assign default values', waitForAsync(() => {
      component.canvasSettingsData = null;

      const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
      sharedSettingsFacade.canvasSettings$ = of(null);
      component.ngOnInit();
      expect(component.canvasSettingsData.showOnCanvas).toEqual(undefined);
    }));

    it('should call polarSettings from application settings and getting no data so  assign default values', waitForAsync(() => {
      component.polarSettingsData = settingsData.polarSettings;

      const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
      sharedSettingsFacade.polarSettings$ = of(null);
      component.ngOnInit();
      expect(component.polarSettingsData.polarCountEnabled).toBeFalsy();
    }));

    it('should call onUserSettingsChanged', () => {
      const event = { value: settingsData.canvasSettings };
     
      spyOn(component, 'saveSettings').and.callThrough();
      component.onCanvasSettingsChanged(event);
      expect(component.saveSettings).toHaveBeenCalled();
    });

    it('should call onPolarSettingsChanged', () => {
      const event = { value: settingsData.canvasSettings };
      spyOn(component, 'saveSettings').and.callThrough();
     
      component.onPolarSettingsChanged(event);
      expect(component.saveSettings).toHaveBeenCalled();
    });

    it('should call onUserSettingsChanged when no value', () => {
      const event = { value: null };
     
      spyOn(component, 'saveSettings').and.callThrough();
      component.onCanvasSettingsChanged(event);
      expect(component.saveSettings).toHaveBeenCalled();
    });

    it('should call onPolarSettingsChanged when no value', () => {
      const event = { value: null };
      spyOn(component, 'saveSettings').and.callThrough();
     
      component.onPolarSettingsChanged(event);
      expect(component.saveSettings).toHaveBeenCalled();
    });

  });
});

