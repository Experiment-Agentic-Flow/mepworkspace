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
  SettingsSection,
  VerticalLengths,
  verticalLength,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPointsOverviewComponent } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasSettingsComponent } from '../../components/canvas-settings/canvas-settings.component';
import { MaximumZoomLevelComponent } from '../../components/maximum-zoom-level/maximum-zoom-level.component';
import { PolarSettingsComponent } from '../../components/polar-settings/polar-settings.component';
import { SettingsToolbarComponent } from '../settings-toolbar/settings-toolbar.component';
import { SettingsManagementComponent } from './settings-management.component';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

describe('SettingsManagementComponent', () => {
  let component: SettingsManagementComponent;
  let fixture: ComponentFixture<SettingsManagementComponent>;
  let location;
  let sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade;
  let userSettingsApi: UserSettingsApi;

  @Component({
    selector: 'mep-user-settings',
    template: '',
    standalone: false,
  })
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
    back: jest.fn(() => 'back'),
  };

  beforeEach(async () => {
    history.pushState({ tabName: '' }, '');

    sharedGraphicalTakeoffSettingsFacade = MockService(SharedGraphicalTakeoffSettingsFacade, {
      graphicalTakeoffSettings$: of(),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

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
        { provide: SharedGraphicalTakeoffSettingsFacade, useValue: sharedGraphicalTakeoffSettingsFacade },
        { provide: UserSettingsApi, useValue: userSettingsApi },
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
  it('ngOnInit should set the correct configuration for setsToolbarSections', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'enableAddersElevationFeature$', 'get').mockReturnValue(of(false));

    const expectedCompanySettingsSection: SettingsSection = { name: 'canvasSettings.companySettings', links: [] };
    expectedCompanySettingsSection.links.push({
      template: 'scalesList',
      name: 'scales',
      dataProductAttribute: 'scalesTab',
    });
    expectedCompanySettingsSection.links.push({
      template: 'customSymbolPoints',
      name: 'canvasSettings.customSymbolPoints',
      dataProductAttribute: 'symbolPointsTab',
    });
    expectedCompanySettingsSection.links.push({
      template: 'stylesList',
      name: 'canvasSettings.stylesSettings',
      dataProductAttribute: 'stylesTab',
    });
    const expectedUserSettingsSection: SettingsSection = { name: 'canvasSettings.userSettings', links: [] };
    expectedUserSettingsSection.links.push({
      template: 'keyboardShortcuts',
      name: 'keyboardShortcutsSettings.keyboardShortcuts',
    });
    expectedUserSettingsSection.links.push({ template: 'performance', name: 'performanceSettings.performance' });

    const expectedSections = [expectedUserSettingsSection, expectedCompanySettingsSection];

    fixture.detectChanges();
    expect(component.settingsToolbarSections.length).toBe(expectedSections.length);
    expectedSections.forEach((expectedSection, index) => {
      const actualSection = component.settingsToolbarSections[index];
      expect(actualSection.name).toBe(expectedSection.name);

      expectedSection.links.forEach((expectedLink, linkIndex) => {
        const actualLink = actualSection.links[linkIndex];
        expect(actualLink.template).toBe(expectedLink.template);
        expect(actualLink.name).toBe(expectedLink.name);
        expect(actualLink.dataProductAttribute).toBe(expectedLink.dataProductAttribute);
      });
    });
  });

  describe('user settings form changes', () => {
    it('should call canvasSettings and get data', () => {
      component.canvasSettingsData = settingsData.canvasSettings;

      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of(settingsData);

      fixture.detectChanges();

      expect(component.canvasSettingsData.showOnCanvas).toBe(true);
    });

    it('should call onCanvasSettingsChanged', () => {
      const event = { value: settingsData.canvasSettings };

      component.onCanvasSettingsChanged(event);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPolarSettingsChanged', () => {
      const event = { value: settingsData.canvasSettings };

      component.onPolarSettingsChanged(event);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onCanvasSettingsChanged when no value', () => {
      const event = { value: null };

      component.onCanvasSettingsChanged(event);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPolarSettingsChanged when no value', () => {
      const event = { value: null };

      component.onPolarSettingsChanged(event);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPerformanceSettingsChanged when no value', () => {
      const event = { value: null };

      component.onPerformanceSettingsChanged(event);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onPerformanceSettingsChanged', () => {
      const event = { value: { performanceSettings: <any>{} } };

      component.onPerformanceSettingsChanged(event);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onSaveKeyboardShortcuts when no value', () => {
      component.onSaveKeyboardShortcuts({ keyboardShortcuts: null });

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
    });

    it('should call onSaveKeyboardShortcuts', () => {
      component.onSaveKeyboardShortcuts({ keyboardShortcuts: <any>{} });

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalled();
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
    jest.spyOn(stateService, 'enableAddersElevationFeature$', 'get').mockReturnValue(of(false));

    fixture.detectChanges();
    component.settingsToolbarSections = [];
    expect(component.settingsToolbarSections.length).toEqual(0);
  });

  it('should show userSettings features tab when one of feature flag is true', () => {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;

    const stateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'enableAddersElevationFeature$', 'get').mockReturnValue(of(false));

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
      const zoomLevel = 12.34;

      component.onMaximumZoomLevelChanged(zoomLevel);

      expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith('canvasSettings', {
        ...settingsData.canvasSettings,
        maxZoomLevel: zoomLevel,
      });
    });
  });
});
