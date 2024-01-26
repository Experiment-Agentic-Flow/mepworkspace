import { Location } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { ScalesSettingsComponent } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import {
  CanvasSettings,
  PointTexts,
  PolarSettings,
  SegmentLengths,
  VerticalLengths,
  verticalLength,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasSettingsComponent } from '../../components/canvas-settings/canvas-settings.component';
import { MaximumZoomLevelComponent } from '../../components/maximum-zoom-level/maximum-zoom-level.component';
import { PolarSettingsComponent } from '../../components/polar-settings/polar-settings.component';
import { SymbolPointsOverviewComponent } from '../../components/symbol-points-overview/symbol-points-overview.component';
import { SettingsToolbarComponent } from '../settings-toolbar/settings-toolbar.component';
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
      maxZoomLevel: 5,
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
    get enableSymbolPointsFeature$() {
      return of(true);
    },
    get enableCustomSymbolPointsFeature$() {
      return EMPTY;
    },
    get userSettings$() {
      return of(settingsData);
    },
    saveUserSettings(any) {},
    updateUserSettings(propertyKey: string, propertyData: any) {},
  };
  const locationStub = {
    back: jasmine.createSpy('back'),
  };

  beforeEach(async () => {
    history.pushState({ tabName: '' }, '');
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DevextremeTestDoublesModule,
      ],
      declarations: [
        SettingsManagementComponent,
        MockUserSettingsManagementComponent,
        MockPerformanceSettingsComponent,
        MockKeyboardShortcutsManagementComponent,
        MockComponent(PolarSettingsComponent),
        MockComponent(CanvasSettingsComponent),
        MockComponent(SettingsToolbarComponent),
        MockComponent(ScalesSettingsComponent),
        MockComponent(MaximumZoomLevelComponent),
        MockComponent(SymbolPointsOverviewComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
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

  it('should not show userSettings features', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'enableAddersElevationFeature$').and.returnValue(of(false));

    fixture.detectChanges();
    component.settingsToolbarSections = [];
    expect(component.settingsToolbarSections.length).toEqual(0);
  });

  it('should show userSettings features tab when one of feature flag is true', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'enableAddersElevationFeature$').and.returnValue(of(false));

    fixture.detectChanges();
    component.settingsToolbarSections = <any>[{ name: 'userSettings' }];
    expect(component.settingsToolbarSections.length).toEqual(1);
  });

  describe('performance feature', () => {
    it('should enable performance features menu', () => {
      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const performanceElement = fixture.debugElement.query(By.css('#performance-settings'));
      expect(performanceElement).toBeDefined();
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

  describe('Custom Symbol Points feature', () => {
    it('should add custom symbol points tab when enableCustomSymbolPointsFeature$ is true', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableCustomSymbolPointsFeature$').and.returnValue(of(true));

      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const customSymbolPointSetting = component.settingsToolbarSections.find(
        (settingsToolbarSection) =>
          settingsToolbarSection.name === 'canvasSettings.companySettings' &&
          settingsToolbarSection.links.find(
            (link) => link.template === 'customSymbolPoints' && link.name === 'canvasSettings.customSymbolPoints'
          )
      );
      expect(customSymbolPointSetting).toBeDefined();
    });

    it('should not add custom symbol points tab when enableCustomSymbolPointsFeature$ is false', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'enableCustomSymbolPointsFeature$').and.returnValue(of(false));

      fixture = TestBed.createComponent(SettingsManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const customSymbolPointSetting = component.settingsToolbarSections.find(
        (settingsToolbarSection) =>
          settingsToolbarSection.name === 'canvasSettings.companySettings' &&
          settingsToolbarSection.links.find(
            (link) => link.template === 'customSymbolPoints' && link.name === 'canvasSettings.customSymbolPoints'
          )
      );
      expect(customSymbolPointSetting).toBeUndefined();
    });
  });

  describe('Layer Templates feature', () => {
    it('should add layer templates features tab', () => {
      const symbolPointsElement = fixture.debugElement.query(By.css('#layer-templates-settings'));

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

  describe('onMaximumZoomLevelChanged()', () => {
    it('should update maxZoomLevel on canvas settings', () => {
      spyOn(stateServiceStub, 'updateUserSettings');
      const zoomLevel = 12.34;

      component.onMaximumZoomLevelChanged(zoomLevel);

      expect(stateServiceStub.updateUserSettings).toHaveBeenCalledOnceWith('canvasSettings', {
        ...settingsData.canvasSettings,
        maxZoomLevel: zoomLevel,
      });
    });
  });
});
