import { Location } from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { StylesOverviewComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { ScalesSettingsComponent } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { GraphicalTakeoffSettingsFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PointTexts,
  SegmentLengths,
  SettingsSection,
  VerticalLengths,
  verticalLength,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPointsOverviewComponent } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CanvasSettingsComponent } from '../../components/canvas-settings/canvas-settings.component';
import { MaximumZoomLevelComponent } from '../../components/maximum-zoom-level/maximum-zoom-level.component';
import { PolarSettingsComponent } from '../../components/polar-settings/polar-settings.component';
import { SettingsToolbarComponent } from '../settings-toolbar/settings-toolbar.component';
import { SettingsManagementComponent } from './settings-management.component';

describe('SettingsManagementComponent', () => {
  let component: SettingsManagementComponent;
  let fixture: ComponentFixture<SettingsManagementComponent>;
  let location;
  let sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade;
  let userSettingsApi: UserSettingsApi;
  let activatedRoute: ActivatedRoute;

  @Component({
    selector: 'mep-user-settings',
    template: '',
    standalone: false,
  })
  class MockUserSettingsManagementComponent {
    @Input() userSettingsViewModel;
    @Output() userSettingSavedEvent: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({
    selector: 'mep-performance-settings',
    template: '',
    standalone: false,
  })
  class MockPerformanceSettingsComponent {
    @Input() performanceSettingsViewModel;
    @Output() performanceSettingsChanged: EventEmitter<any> = new EventEmitter<any>();
  }

  @Component({
    selector: 'mep-keyboard-shortcuts-management',
    template: '',
    standalone: false,
  })
  class MockKeyboardShortcutsManagementComponent {
    @Output() saveKeyboardShortcuts: EventEmitter<any> = new EventEmitter<any>();
  }

  const settingsData: {
    canvasSettings: CanvasSettings;
    performanceSettings: PerformanceSettings;
    keyboardShortcuts: KeyboardShortcuts;
  } = {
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
      crossHairEnabled: false,
      polarModeEnabled: false,
      polarSettings: {
        polarCountEnabled: true,
        angleInterval: 45,
      },
    },
    performanceSettings: {} as PerformanceSettings,
    keyboardShortcuts: {} as KeyboardShortcuts,
  };

  const locationStub = {
    back: jest.fn(() => 'back'),
  };
  let featureFlagsApi: FeatureFlagsApi;
  let graphicalTakeoffSettingsFeatures: GraphicalTakeoffSettingsFeatures;

  beforeEach(async () => {
    history.pushState({ tabName: '' }, '');

    sharedGraphicalTakeoffSettingsFacade = MockService(SharedGraphicalTakeoffSettingsFacade, {
      graphicalTakeoffSettings$: of(),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    graphicalTakeoffSettingsFeatures = MockService(GraphicalTakeoffSettingsFeatures, {
      companyDetails: signal(false),
    });
    activatedRoute = MockService(ActivatedRoute);
    activatedRoute.queryParams = of({ section: 'takeoff' });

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
        MockComponent(StylesOverviewComponent),
      ],
      providers: [
        { provide: Location, useValue: locationStub },
        { provide: SharedGraphicalTakeoffSettingsFacade, useValue: sharedGraphicalTakeoffSettingsFacade },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: GraphicalTakeoffSettingsFeatures,
          useValue: graphicalTakeoffSettingsFeatures,
        },
        {
          provide: ActivatedRoute,
          useValue: activatedRoute,
        },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;
    component.selectedSettingLink = 'takeoff';
    location = fixture.debugElement.injector.get(Location);
    fixture.detectChanges();

    return component;
  }

  function expectUpdateUserSettings(propertyKey: string, propertyValue: any) {
    expect(userSettingsApi.updateUserSettings).toHaveBeenCalledWith(propertyKey, propertyValue, {
      success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
      error: 'settings.canvasSettings.updateUserAppSettingsError',
    });
  }

  it('ngOnInit should set the correct configuration for setsToolbarSections', () => {
    createComponent();

    const expectedCompanySettingsSection: SettingsSection = { name: 'canvasSettings.companySettings', links: [] };
    expectedCompanySettingsSection.links.push({
      template: 'scalesList',
      name: 'scales',
      dataProductId: 'companySettingsScalesLink',
    });
    expectedCompanySettingsSection.links.push({
      template: 'customSymbolPoints',
      name: 'canvasSettings.customSymbolPoints',
      dataProductId: 'companySettingsSymbolPointsLink',
    });
    expectedCompanySettingsSection.links.push({
      template: 'stylesList',
      name: 'canvasSettings.stylesSettings',
      dataProductId: 'companySettingsStylesLink',
    });
    const expectedUserSettingsSection: SettingsSection = { name: 'canvasSettings.userSettings', links: [] };
    expectedUserSettingsSection.links.push({
      template: 'canvasSettings',
      name: 'takeoff',
      dataProductId: 'userSettingsTakeoffLink',
    });
    expectedUserSettingsSection.links.push({
      template: 'keyboardShortcuts',
      name: 'keyboardShortcutsSettings.keyboardShortcuts',
      dataProductId: 'userSettingsKeyboardShortcutsLink',
    });
    expectedUserSettingsSection.links.push({
      template: 'performance',
      name: 'performanceSettings.performance',
      dataProductId: 'userSettingsPerformanceLink',
    });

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
        expect(actualLink.dataProductId).toBe(expectedLink.dataProductId);
      });
    });
  });

  describe('ngOnInit - queryParams section parameter', () => {
    it('should set selectedSettingLink from queryParams section when present', () => {
      activatedRoute.queryParams = of({ section: 'performance' });

      createComponent();

      expect(component.selectedSettingLink).toBe('performance');
    });
    it('should not override selectedSettingLink when queryParams section is undefined', () => {
      activatedRoute.queryParams = of({});

      createComponent();

      expect(component.selectedSettingLink).toBe('takeoff');
    });

    it('should use queryParams section after setSelectedSettingLink', () => {
      history.pushState({ tabName: 'stylesList' }, '');
      activatedRoute.queryParams = of({ section: 'keyboardShortcutsSettings.keyboardShortcuts' });

      createComponent();

      expect(component.selectedSettingLink).toBe('keyboardShortcutsSettings.keyboardShortcuts');
    });
  });

  it('should add company details link when feature flags TruEst_DEV_Company_Details are enabled and have companyDetails feature', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    const graphicalTakeoffSettingsFeatures = TestBed.inject(GraphicalTakeoffSettingsFeatures);

    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === 'TruEst_DEV_Company_Details') {
        return signal(true);
      }
    });

    jest.spyOn(graphicalTakeoffSettingsFeatures, 'companyDetails').mockReturnValue(true);

    createComponent();

    const companySettingsSection = component.settingsToolbarSections[1];
    const companyLinks = companySettingsSection.links;

    expect(companyLinks[0]).toEqual({
      template: 'companyDetails',
      name: 'companyDetails',
      dataProductId: 'companySettingsDetailsLink',
    });
    expect(companyLinks.length).toBe(5);
  });
  it('should not add company details link when feature flags TruEst_DEV_Company_Details is disabled', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    const graphicalTakeoffSettingsFeatures = TestBed.inject(GraphicalTakeoffSettingsFeatures);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === 'TruEst_DEV_Company_Details') {
        return signal(false);
      }
    });
    jest.spyOn(graphicalTakeoffSettingsFeatures, 'companyDetails').mockReturnValue(true);
    createComponent();
    const companySettingsSection = component.settingsToolbarSections[1];
    const companyLinks = companySettingsSection.links;
    expect(companyLinks.find((link) => link.template === 'companyDetails')).toBeUndefined();
    expect(companyLinks.length).toBe(4);
  });

  it('should not add company details link when feature flags companyDetails is false', () => {
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    const graphicalTakeoffSettingsFeatures = TestBed.inject(GraphicalTakeoffSettingsFeatures);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
      if (flag === 'TruEst_DEV_Company_Details') {
        return signal(true);
      }
    });
    jest.spyOn(graphicalTakeoffSettingsFeatures, 'companyDetails').mockReturnValue(false);
    createComponent();
    const companySettingsSection = component.settingsToolbarSections[1];
    const companyLinks = companySettingsSection.links;
    expect(companyLinks.find((link) => link.template === 'companyDetails')).toBeUndefined();
    expect(companyLinks.length).toBe(4);
  });

  describe('user settings form changes', () => {
    it('should call canvasSettings and get data', () => {
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of(settingsData);

      createComponent();

      expect(component.canvasSettingsData.showOnCanvas).toBe(true);
    });

    it('should call onCanvasSettingsChanged', () => {
      const event = { value: { canvasSettings: settingsData.canvasSettings } };

      createComponent().onCanvasSettingsChanged(event);

      expectUpdateUserSettings('canvasSettings', settingsData.canvasSettings);
    });

    it('should preserve existing polarSettings when updating canvasSettings', () => {
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of(settingsData);
      const componentInstance = createComponent();

      const updatedCanvasSettings: Partial<CanvasSettings> = {
        verticalLength: verticalLength.adder,
        adderValue: 10,
        showOnCanvas: false,
        showSegmentLength: SegmentLengths.showNever,
        showVerticalLength: VerticalLengths.showWhenSelected,
        showPointText: PointTexts.showNever,
        showOutline: false,
        outlineColor: '#000000',
        strokeWidth: 5,
        maxZoomLevel: 10,
        crossHairEnabled: true,
        polarModeEnabled: true,
      };

      const event = { value: { canvasSettings: updatedCanvasSettings } };

      componentInstance.onCanvasSettingsChanged(event);

      const updateUserSettingsMock = userSettingsApi.updateUserSettings as jest.Mock;
      const lastCallArgs = updateUserSettingsMock.mock.calls[updateUserSettingsMock.mock.calls.length - 1];
      const mergedCanvasSettings = lastCallArgs[1];

      expect(mergedCanvasSettings.polarSettings).toEqual(settingsData.canvasSettings.polarSettings);
      expect(mergedCanvasSettings.strokeWidth).toBe(5);
    });

    it('should call onPolarSettingsChanged', () => {
      const event = { value: { polarSettings: settingsData.canvasSettings.polarSettings } };

      createComponent().onPolarSettingsChanged(event);

      expectUpdateUserSettings('canvasSettings.polarSettings', settingsData.canvasSettings);
    });

    it('should call onCanvasSettingsChanged when no value', () => {
      const event = { value: null };

      createComponent().onCanvasSettingsChanged(event);

      expectUpdateUserSettings('canvasSettings', undefined);
    });

    it('should call onPolarSettingsChanged when no value', () => {
      const event = { value: null };

      createComponent().onPolarSettingsChanged(event);

      expectUpdateUserSettings('canvasSettings.polarSettings', undefined);
    });

    it('should call onPerformanceSettingsChanged when no value', () => {
      const event = { value: null };

      createComponent().onPerformanceSettingsChanged(event);

      expectUpdateUserSettings('performanceSettings', undefined);
    });

    it('should call onPerformanceSettingsChanged', () => {
      const event = { value: { performanceSettings: {} } };

      createComponent().onPerformanceSettingsChanged(event);

      expectUpdateUserSettings('performanceSettings', {});
    });

    it('should call onSaveKeyboardShortcuts when no value', () => {
      createComponent().onSaveKeyboardShortcuts({ keyboardShortcuts: null });

      expectUpdateUserSettings('keyboardShortcuts', null);
    });

    it('should call onSaveKeyboardShortcuts', () => {
      createComponent().onSaveKeyboardShortcuts({ keyboardShortcuts: {} });

      expectUpdateUserSettings('keyboardShortcuts', {});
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
      createComponent();

      const scalesElement = fixture.debugElement.query(By.css('#scale-settings'));
      expect(scalesElement).toBeDefined();
    });
  });

  describe('performance feature', () => {
    it('should enable performance features menu', () => {
      createComponent();

      const performanceElement = fixture.debugElement.query(By.css('#performance-settings'));
      expect(performanceElement).toBeDefined();
    });
  });

  describe('setSelectedSettingLink()', () => {
    it('should call setSelectedSettingLink when history.state.tabName is other than stylesList', () => {
      history.pushState({ tabName: 'style' }, '');
      createComponent();
      component.settingsToolbarSections = [
        {
          name: 'UserSettings',
          links: [{ name: 'scales', template: 'scales', dataProductId: 'companySettingsScalesLink' }],
        },
      ];

      component.setSelectedSettingLink();
      expect(component.selectedSettingLink).toBe('takeoff');
    });
    it('should call setSelectedSettingLink when history.state.tabName is empty ', () => {
      history.pushState({ tabsName: '' }, '');
      createComponent();
      component.settingsToolbarSections = [];

      component.setSelectedSettingLink();
      expect(component.selectedSettingLink).toBe('takeoff');
    });
    it('should call setSelectedSettingLink when history.state.tabName is stylesList ', () => {
      history.pushState({ tabName: 'stylesList' }, '');
      createComponent();
      component.settingsToolbarSections = [
        {
          name: 'UserSettings',
          links: [{ name: 'scales', template: 'scales', dataProductId: 'companySettingsScalesLink' }],
        },
        {
          name: 'UserSettings',
          links: [
            {
              name: 'canvasSettings.stylesSettings',
              template: 'stylesList',
              dataProductId: 'companySettingsStylesLink',
            },
          ],
        },
      ];
      component.setSelectedSettingLink();

      expect(component.selectedSettingLink).toBe('canvasSettings.stylesSettings');
    });
  });

  describe('Layer Templates feature', () => {
    it('should add layer templates features tab', () => {
      createComponent();

      const symbolPointsElement = fixture.debugElement.query(By.css('#layer-templates-settings'));

      expect(symbolPointsElement).toBeDefined();
    });
  });

  describe('onSelectSetting', () => {
    it('should change the selected link', () => {
      const event = 'takeoff';

      createComponent().onSelectSetting(event);

      expect(component.selectedSettingLink).toEqual('takeoff');
    });
  });

  describe('onMaximumZoomLevelChanged()', () => {
    it('should update maxZoomLevel on canvas settings', () => {
      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of(settingsData);
      const zoomLevel = '12.34' as any; // Simulating a string input for zoom level

      createComponent().onMaximumZoomLevelChanged(zoomLevel);

      const canvasSettingsArg = (userSettingsApi.updateUserSettings as jest.Mock).mock.lastCall[1];
      const maxZoomLevelArg = canvasSettingsArg.maxZoomLevel;

      expect(typeof maxZoomLevelArg).toBe('number');
      expect(maxZoomLevelArg).toBe(12.34);
      expectUpdateUserSettings('canvasSettings', {
        ...settingsData.canvasSettings,
        maxZoomLevel: 12.34,
      });
    });
  });
});
