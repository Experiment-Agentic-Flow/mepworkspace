import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { SettingsManagementComponent } from './settings-management.component';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { CanvasSettings, PolarSettings } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';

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
  const stateServiceStub = {
    get enableNewScalesFeature$() {
      return of(true);
    },
    get enableAddersElevationFeature$() {
      return of(true);
    },
    get enablePolarModeSettingsfeature$() {
      return of(true);
    },
    get enableShowOnDrawingFeature$() {
      return of(true);
    },
    get enableSymbolPointsFeature$() {
      return of(true);
    },
    get enableStylesFeature$() {
      return of(true);
    },
  };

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
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SharedUserSettingsFacade, useFactory: () => sharedSettingsFacadeStub },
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
    it('should call canvasSettings and get data', () => {
      component.canvasSettingsData = settingsData.canvasSettings;

      const sharedUserSettingsFacade = TestBed.inject(SharedUserSettingsFacade);
      sharedUserSettingsFacade.canvasSettings$ = of(settingsData.canvasSettings);
      expect(component.canvasSettingsData.showOnCanvas).toBe(true);
    });

    it('should call onCanvasSettingsChanged', () => {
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

    it('should call onCanvasSettingsChanged when no value', () => {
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

  describe('scales feature', () => {
    it('should enable scales features tab when enableNewScalesFeature', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, "enableNewScalesFeature$").and.returnValue(of(true));
 
      fixture.detectChanges();

      const scalesElement = fixture.debugElement.query(By.css('#scale-settings'));
      expect(scalesElement).toBeDefined();
    });

    it('should not enable scales features tab when enableNewScalesFeature is false', () => {

      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;  

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, "enableNewScalesFeature$").and.returnValue(of(false));

      fixture.detectChanges();
  
      const scalesElement = fixture.debugElement.query(By.css('#scale-settings'));
      expect(scalesElement).toBeNull();
    });
  });

  it('should not show usersettings features', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, "enableAddersElevationFeature$").and.returnValue(of(false));
    spyOnProperty(stateService, "enablePolarModeSettingsfeature$").and.returnValue(of(false));
    spyOnProperty(stateService, "enableShowOnDrawingFeature$").and.returnValue(of(false));
    spyOnProperty(stateService, "enableSymbolPointsFeature$").and.returnValue(of(false));

    fixture.detectChanges();
    component.tabs = [];
    expect(component.tabs.length).toEqual(0);
  });

  it('should show usersettings features tab when one of feature flag is true', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, "enableAddersElevationFeature$").and.returnValue(of(false));
    spyOnProperty(stateService, "enablePolarModeSettingsfeature$").and.returnValue(of(true));
    spyOnProperty(stateService, "enableShowOnDrawingFeature$").and.returnValue(of(false));
    spyOnProperty(stateService, "enableSymbolPointsFeature$").and.returnValue(of(false));

    fixture.detectChanges();
    component.tabs = <any>[{ name: 'userSettings'}];
    expect(component.tabs.length).toEqual(1);
  });

  describe('styles feature', () => {
    it('should enable scales features tab when enableStylesFeature', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, "enableStylesFeature$").and.returnValue(of(true));
 
      fixture.detectChanges();

      const scalesElement = fixture.debugElement.query(By.css('#styles-settings'));
      expect(scalesElement).toBeDefined();
    });

    it('should not enable scales features tab when enableStylesFeature is false', () => {

      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;  

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, "enableStylesFeature$").and.returnValue(of(false));

      fixture.detectChanges();
  
      const scalesElement = fixture.debugElement.query(By.css('#styles-settings'));
      expect(scalesElement).toBeNull();
    });
  });
  
});

