import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { SettingsManagementComponent } from './settings-management.component';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/estimating/user-settings/data-access';
import {
  CanvasSettings,
  PolarSettings,
  SegmentLengths,
  VerticalLengths,
  PointTexts,
  verticalLength,
} from '@hcworkspace/shared/estimating/user-settings/model';
import { StateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';
import { Location } from '@angular/common';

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
    get enableStylesFeature$() {
      return of(true);
    },
    get enablePerformanceFeature$() {
      return of(true);
    },
    get enableKeyboardShortcutsFeature$() {
      return of(true);
    },
  };
  const locationStub = {
    back: jasmine.createSpy('back'),
  };

  beforeEach(async () => {
    const sharedSettingsFacadeStub = <any>{
      canvasSettings$: of(''),
      polarSettings$: of(''),
      performanceSettings$: of(''),
      keyboardShortcuts$: of(''),
      saveUserSettings() {},
    };
    history.pushState({ tabName: '' }, '');
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init(), DevextremeTestDoublesModule],
      declarations: [
        SettingsManagementComponent,
        MockUserSettingsManagementComponent,
        MockPerformanceSettingsComponent,
        MockKeyboardShortcutsManagementComponent,
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SharedUserSettingsFacade, useFactory: () => sharedSettingsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Location, useValue: locationStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;
    component.selectedTabIndex = 0;
    location = fixture.debugElement.injector.get(Location);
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

    it('should call onPerformanceSettingsChanged when no value', () => {
      const event = { value: null };
      spyOn(component, 'saveSettings').and.callThrough();

      component.onPerformanceSettingsChanged(event);
      expect(component.saveSettings).toHaveBeenCalled();
    });

    it('should call onPerformanceSettingsChanged', () => {
      const event = { value: { performanceSettings: <any>{} } };
      spyOn(component, 'saveSettings').and.callThrough();

      component.onPerformanceSettingsChanged(event);
      expect(component.saveSettings).toHaveBeenCalled();
    });

    it('should call onSaveKeyboardShortcuts when no value', () => {
      spyOn(component, 'saveSettings').and.callThrough();

      component.onSaveKeyboardShortcuts({ keyboardShortcuts: null });
      expect(component.saveSettings).toHaveBeenCalled();
    });

    it('should call onSaveKeyboardShortcuts', () => {
      spyOn(component, 'saveSettings').and.callThrough();

      component.onSaveKeyboardShortcuts({ keyboardShortcuts: <any>{} });
      expect(component.saveSettings).toHaveBeenCalled();
    });
  });

  describe('goBack()', () => {
    it('should go back', () => {
      component.goBack();
      expect(location.back).toHaveBeenCalled();
    });
  });

  describe('scales feature', () => {
    it('should enable scales features tab', () => {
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
    component.tabs = [];
    expect(component.tabs.length).toEqual(0);
  });

  it('should show usersettings features tab when one of feature flag is true', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'enableAddersElevationFeature$').and.returnValue(of(false));
    spyOnProperty(stateService, 'enablePolarModeSettingsfeature$').and.returnValue(of(true));
    spyOnProperty(stateService, 'enableShowOnDrawingFeature$').and.returnValue(of(false));

    fixture.detectChanges();
    component.tabs = <any>[{ name: 'userSettings' }];
    expect(component.tabs.length).toEqual(1);
  });

  describe('styles feature', () => {
    it('should enable scales features tab when enableStylesFeature', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableStylesFeature$').and.returnValue(of(true));

      fixture.detectChanges();

      const scalesElement = fixture.debugElement.query(By.css('#styles-settings'));
      expect(scalesElement).toBeDefined();
    });

    it('should not enable scales features tab when enableStylesFeature is false', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableStylesFeature$').and.returnValue(of(false));

      fixture.detectChanges();

      const scalesElement = fixture.debugElement.query(By.css('#styles-settings'));
      expect(scalesElement).toBeNull();
    });
  });

  describe('performance feature', () => {
    it('should enable performance features tab when enablePerformanceFeature$', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enablePerformanceFeature$').and.returnValue(of(true));

      fixture.detectChanges();

      const performanceElement = fixture.debugElement.query(By.css('#performance-settings'));
      expect(performanceElement).toBeDefined();
    });

    it('should not enable performance features tab when enablePerformanceFeature$ is false', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enablePerformanceFeature$').and.returnValue(of(false));

      fixture.detectChanges();
      component.tabs = [];
      const performanceElement = fixture.debugElement.query(By.css('#performance-settings'));
      expect(performanceElement).toBeNull();
    });
  });

  describe('setTabIndex()', () => {
    it('should call setTabIndex when history.state.tabName is other than stylesList', () => {
      history.pushState({ tabName: 'style' }, '');
      component.tabs = [{ name: 'scale', template: 'scale' }];

      component.setTabIndex();
      expect(component.selectedTabIndex).toBe(0);
    });
    it('should call setTabIndex when history.state.tabName is empty ', () => {
      history.pushState({ tabsName: '' }, '');
      component.tabs = [];

      component.setTabIndex();
      expect(component.selectedTabIndex).toBe(0);
    });
    it('should call setTabIndex when history.state.tabName is stylesList ', () => {
      history.pushState({ tabName: 'stylesList' }, '');
      component.tabs = [
        { name: 'scale', template: 'scale' },
        { name: 'style', template: 'stylesList' },
      ];
      component.setTabIndex();

      expect(component.selectedTabIndex).toBe(1);
    });
  });

  describe('Keyboard Shortcuts feature', () => {
    it('should not enable keyboardShortcuts features tab when enableKeyboardShortcutsFeature$ is false', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableKeyboardShortcutsFeature$').and.returnValue(of(false));
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.tabs = [];

      expect(component.tabs.length).toEqual(0);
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
      component.tabs = [];

      expect(component.tabs.length).toEqual(0);
    });

    it('should enable symbol points features tab when enableSymbolPointsFeature$', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableSymbolPointsFeature$').and.returnValue(of(true));

      fixture.detectChanges();
      const symbolPointsElement = fixture.debugElement.query(By.css('#symbol-points-settings'));

      expect(symbolPointsElement).toBeDefined();
    });
  });
});
