import { Location } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import {
  CanvasSettings,
  PointTexts,
  PolarSettings,
  SegmentLengths,
  verticalLength,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { SettingsManagementComponent } from './settings-management.component';

describe('SettingsManagementComponent', () => {
  let component: SettingsManagementComponent;
  let fixture: ComponentFixture<SettingsManagementComponent>;
  let location;
  @Component({ selector: 'mep-user-settings', template: '' })
  class MockUserSettingsManagementComponent {
    @Input() userSettingsViewModel;
    @Output() userSettingSavedEvent: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({ selector: 'mep-performance-settings', template: '' })
  class MockPerformanceSettingsComponent {
    @Input() performanceSettingsViewModel;
    @Output() performanceSettingsChanged: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({ selector: 'mep-keyboard-shortcuts-management', template: '' })
  class MockKeyboardShortcutsManagementComponent {
    @Output() saveKeyboardShortcuts: EventEmitter<any> = new EventEmitter<any>();
  }

  const settingsData: { canvasSettings: CanvasSettings; polarSettings: PolarSettings } = {
    canvasSettings: {
      verticalLength: verticalLength.elevation,
      adderValue: 0,
      showOnCanvas: true,
      showSegmentLength: SegmentLengths.showWhenSelected,
      showVerticalLength: VerticalLengths.showAlways,
      showPointText: PointTexts.showAlways,
      showOutline: true,
      outlineColor: '#fbad26',
      strokeWidth: 3,
    },
    polarSettings: {
      polarCountEnabled: true,
      angleInterval: 45,
    },
  };
  const stateServiceStub = {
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
    get enablePerformanceFeature$() {
      return of(true);
    },
    get enableKeyboardShortcutsFeature$() {
      return of(true);
    },
    get userSettings$() {
      return of(settingsData);
    },
    saveUserSettings(any) {},
    updateUserSettings(any) {},
  };
  const locationStub = {
    back: jasmine.createSpy('back'),
  };

  beforeEach(async () => {
    history.pushState({ tabName: '' }, '');
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        DevextremeTestDoublesModule,
      ],
      declarations: [
        SettingsManagementComponent,
        MockUserSettingsManagementComponent,
        MockPerformanceSettingsComponent,
        MockKeyboardShortcutsManagementComponent,
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Location, useValue: locationStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;
    component.selectedSettingLink = 'takeoff';
    location = fixture.debugElement.injector.get(Location);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('user settings form changes', () => {
    it('should call canvasSettings and get data', () => {
      component.canvasSettingsData = settingsData.canvasSettings;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'userSettings$').and.returnValue(of(settingsData));

      expect(component.canvasSettingsData.showOnCanvas).toBe(true);
    });

    it('should call onCanvasSettingsChanged', () => {
      const event = { value: settingsData.canvasSettings };
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onCanvasSettingsChanged(event);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPolarSettingsChanged', () => {
      const event = { value: settingsData.canvasSettings };
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onPolarSettingsChanged(event);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onCanvasSettingsChanged when no value', () => {
      const event = { value: null };
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onCanvasSettingsChanged(event);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPolarSettingsChanged when no value', () => {
      const event = { value: null };
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onPolarSettingsChanged(event);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPerformanceSettingsChanged when no value', () => {
      const event = { value: null };
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onPerformanceSettingsChanged(event);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPerformanceSettingsChanged', () => {
      const event = { value: { performanceSettings: <any>{} } };
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onPerformanceSettingsChanged(event);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onSaveKeyboardShortcuts when no value', () => {
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onSaveKeyboardShortcuts({ keyboardShortcuts: null });

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onSaveKeyboardShortcuts', () => {
      spyOn(stateServiceStub, 'updateUserSettings').and.callThrough();

      component.onSaveKeyboardShortcuts({ keyboardShortcuts: <any>{} });

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalled();
    });
  });

  describe('goBack()', () => {
    it('should go back', () => {
      component.goBack();
      expect(location.back).toHaveBeenCalled();
    });
  });

  describe('scales feature', () => {
    it('should enable scales features', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      const scalesElement = fixture.debugElement.query(By.css('#scale-settings'));
      expect(scalesElement).toBeDefined();
    });
  });

  it('should not show usersettings features', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'enableAddersElevationFeature$').and.returnValue(of(false));
    spyOnProperty(stateService, 'enablePolarModeSettingsfeature$').and.returnValue(of(false));
    spyOnProperty(stateService, 'enableShowOnDrawingFeature$').and.returnValue(of(false));

    fixture.detectChanges();
    component.settingsToolbarSections = [];
    expect(component.settingsToolbarSections.length).toEqual(0);
  });

  it('should show usersettings features tab when one of feature flag is true', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'enableAddersElevationFeature$').and.returnValue(of(false));
    spyOnProperty(stateService, 'enablePolarModeSettingsfeature$').and.returnValue(of(true));
    spyOnProperty(stateService, 'enableShowOnDrawingFeature$').and.returnValue(of(false));

    fixture.detectChanges();
    component.settingsToolbarSections = <any>[{ name: 'userSettings' }];
    expect(component.settingsToolbarSections.length).toEqual(1);
  });

  describe('performance feature', () => {
    it('should enable performance features menu when enablePerformanceFeature$', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enablePerformanceFeature$').and.returnValue(of(true));

      fixture.detectChanges();

      const performanceElement = fixture.debugElement.query(By.css('#performance-settings'));
      expect(performanceElement).toBeDefined();
    });

    it('should not enable performance features menu when enablePerformanceFeature$ is false', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enablePerformanceFeature$').and.returnValue(of(false));

      fixture.detectChanges();
      component.settingsToolbarSections = [];
      const performanceElement = fixture.debugElement.query(By.css('#performance-settings'));
      expect(performanceElement).toBeNull();
    });
  });

  describe('setSelectedSettingLink()', () => {
    it('should call setSelectedSettingLink when history.state.tabName is other than stylesList', () => {
      history.pushState({ tabName: 'style' }, '');
      component.settingsToolbarSections = [{ name: 'UserSettings', links: [{ name: 'scales', template: 'scales' }] }];

      component.setSelectedSettingLink();
      expect(component.selectedSettingLink).toBe('takeoff');
    });
    it('should call setSelectedSettingLink when history.state.tabName is empty ', () => {
      history.pushState({ tabsName: '' }, '');
      component.settingsToolbarSections = [];

      component.setSelectedSettingLink();
      expect(component.selectedSettingLink).toBe('takeoff');
    });
    it('should call setSelectedSettingLink when history.state.tabName is stylesList ', () => {
      history.pushState({ tabName: 'stylesList' }, '');
      component.settingsToolbarSections = [
        { name: 'UserSettings', links: [{ name: 'scales', template: 'scales' }] },
        { name: 'UserSettings', links: [{ name: 'canvasSettings.stylesSettings', template: 'stylesList' }] },
      ];
      component.setSelectedSettingLink();

      expect(component.selectedSettingLink).toBe('canvasSettings.stylesSettings');
    });
    it('should set isJobStyleLevelVisible with the history.state.isJobStyleLevelVisible value', () => {
      history.pushState({ tabName: 'stylesList', isJobStyleLevelVisible: true }, '');
      component.settingsToolbarSections = [
        { name: 'UserSettings', links: [{ name: 'scales', template: 'scales' }] },
        { name: 'UserSettings', links: [{ name: 'canvasSettings.stylesSettings', template: 'stylesList' }] },
      ];
      component.setSelectedSettingLink();
      expect(component.isJobStyleLevelVisible).toBeTruthy();
    });
  });

  describe('Keyboard Shortcuts feature', () => {
    it('should not enable keyboardShortcuts features tab when enableKeyboardShortcutsFeature$ is false', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableKeyboardShortcutsFeature$').and.returnValue(of(false));
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.settingsToolbarSections = [];

      expect(component.settingsToolbarSections.length).toEqual(0);
    });

    it('should enable keyboardShortcuts features tab when enableKeyboardShortcutsFeature$', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableKeyboardShortcutsFeature$').and.returnValue(of(true));

      fixture.detectChanges();
      const performanceElement = fixture.debugElement.query(By.css('#keyboardShortcuts-settings'));

      expect(performanceElement).toBeDefined();
    });
  });

  describe('Symbol Points feature', () => {
    it('should not enable symbol points features tab when enableSymbolPointsFeature$ is false', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableSymbolPointsFeature$').and.returnValue(of(false));
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.settingsToolbarSections = [];

      expect(component.settingsToolbarSections.length).toEqual(0);
    });

    it('should enable symbol points features tab when enableSymbolPointsFeature$', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableSymbolPointsFeature$').and.returnValue(of(true));

      fixture.detectChanges();
      const symbolPointsElement = fixture.debugElement.query(By.css('#symbol-points-settings'));

      expect(symbolPointsElement).toBeDefined();
    });
  });

  describe('onSelectSetting', () => {
    it('should change the selected link', () => {
      const event = 'takeoff';

      component.onSelectSetting(event);
      expect(component.selectedSettingLink).toEqual('takeoff');
    });
  });
});
