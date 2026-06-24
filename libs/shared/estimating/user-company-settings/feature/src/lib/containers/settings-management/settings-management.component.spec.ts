import { Location } from '@angular/common';
import { Component, EventEmitter, Input, Output, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LayerTemplatesComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesOverviewComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { ScalesSettingsComponent } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SymbolPointsOverviewComponent } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { UserCompanySettingsFeatures } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PointTexts,
  SegmentLengths,
  VerticalLengths,
  verticalLength,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AISymbolsLibraryComponent } from '../../components/ai-symbols-library/ai-symbols-library.component';
import { CanvasSettingsComponent } from '../../components/canvas-settings/canvas-settings.component';
import { CompanyDetailsComponent } from '../../components/company-details/company-details.component';
import { MaximumZoomLevelComponent } from '../../components/maximum-zoom-level/maximum-zoom-level.component';
import { PolarSettingsComponent } from '../../components/polar-settings/polar-settings.component';
import { SettingsToolbarComponent } from '../settings-toolbar/settings-toolbar.component';
import { SettingsManagementComponent } from './settings-management.component';

describe('SettingsManagementComponent', () => {
  let component: SettingsManagementComponent;
  let fixture: ComponentFixture<SettingsManagementComponent>;

  let activatedRoute: ActivatedRoute;
  let location: Location;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade;
  let userSettingsApi: UserSettingsApi;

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
  let userCompanySettingsFeatures: UserCompanySettingsFeatures;

  beforeEach(async () => {
    jest.resetAllMocks();
    history.pushState({ tabName: '' }, '');

    sharedUserCompanySettingsFacade = MockService(SharedUserCompanySettingsFacade, {
      userCompanySettings: signal(settingsData),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn(),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    userCompanySettingsFeatures = MockService(UserCompanySettingsFeatures, {
      companyDetails: signal(false),
    });
    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiSymbolLibrary: signal(false),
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
        MockPerformanceSettingsComponent,
        MockKeyboardShortcutsManagementComponent,
        MockComponent(CompanyDetailsComponent),
        MockComponent(LayerTemplatesComponent),
        MockComponent(AISymbolsLibraryComponent),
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
        { provide: SharedUserCompanySettingsFacade, useValue: sharedUserCompanySettingsFacade },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: UserCompanySettingsFeatures,
          useValue: userCompanySettingsFeatures,
        },
        {
          provide: SharedGraphicalTakeoffFeatures,
          useValue: sharedGraphicalTakeoffFeatures,
        },
        {
          provide: ActivatedRoute,
          useValue: activatedRoute,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(SettingsManagementComponent);
    component = fixture.componentInstance;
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

  describe('initialization', () => {
    it('should initialize toolbar sections when ngOnInit runs', () => {
      createComponent();

      expect(component.settingsToolbarSections.length).toBe(2);

      expect(component.settingsToolbarSections[0]).toEqual({
        name: 'canvasSettings.userSettings',
        links: [
          {
            template: 'canvasSettings',
            name: 'takeoff',
            dataProductId: 'userSettingsTakeoffLink',
          },
          {
            template: 'keyboardShortcuts',
            name: 'keyboardShortcutsSettings.keyboardShortcuts',
            dataProductId: 'userSettingsKeyboardShortcutsLink',
          },
          {
            template: 'performance',
            name: 'performanceSettings.performance',
            dataProductId: 'userSettingsPerformanceLink',
          },
        ],
      });

      expect(component.settingsToolbarSections[1]).toEqual({
        name: 'canvasSettings.companySettings',
        links: [
          {
            template: 'scalesList',
            name: 'scales',
            dataProductId: 'companySettingsScalesLink',
          },
          {
            template: 'customSymbolPoints',
            name: 'canvasSettings.customSymbolPoints',
            dataProductId: 'companySettingsSymbolPointsLink',
          },
          {
            template: 'stylesList',
            name: 'canvasSettings.stylesSettings',
            dataProductId: 'companySettingsStylesLink',
          },
          {
            template: 'layerTemplates',
            name: 'canvasSettings.layerTemplatesSettings',
            dataProductId: 'companySettingsLayerTemplatesLink',
          },
        ],
      });
    });

    it('should initialize settings data from facade when component is created', () => {
      createComponent();

      expect(component.performanceSettingsData()).toEqual(settingsData.performanceSettings);
    });
  });

  describe('selected setting resolution', () => {
    it('should set selectedSettingLink from query params when section is present', () => {
      activatedRoute.queryParams = of({ section: 'performanceSettings.performance' });

      createComponent();

      expect(component.selectedSettingLink).toBe('performanceSettings.performance');
    });

    it('should keep selectedSettingLink from history state when query param section is missing', () => {
      history.pushState({ tabName: 'stylesList' }, '');
      activatedRoute.queryParams = of({});

      createComponent();

      expect(component.selectedSettingLink).toBe('canvasSettings.stylesSettings');
    });

    it('should fallback to takeoff when no matching history state link exists', () => {
      history.pushState({ tabName: 'missing-tab' }, '');
      activatedRoute.queryParams = of({});

      createComponent();

      expect(component.selectedSettingLink).toBe('takeoff');
    });
  });

  describe('setSelectedSettingLink', () => {
    it('should set selected setting link to matching link name when history state tabName matches', () => {
      createComponent();
      history.pushState({ tabName: 'stylesList' }, '');

      component.setSelectedSettingLink();

      expect(component.selectedSettingLink).toBe('canvasSettings.stylesSettings');
    });

    it('should set selected setting link to takeoff when history state tabName has no match', () => {
      createComponent();
      history.pushState({ tabName: 'not-found' }, '');

      component.setSelectedSettingLink();

      expect(component.selectedSettingLink).toBe('takeoff');
    });

    it('should not change selected setting link when sections are empty', () => {
      createComponent();
      component.selectedSettingLink = 'performanceSettings.performance';
      component.settingsToolbarSections = [];

      component.setSelectedSettingLink();

      expect(component.selectedSettingLink).toBe('performanceSettings.performance');
    });
  });

  describe('feature-driven links', () => {
    it('should add company details link when company details flag and feature are enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(userCompanySettingsFeatures, 'companyDetails').mockReturnValue(true);

      createComponent();

      const companyLinks = component.settingsToolbarSections[1].links;
      expect(companyLinks[0]).toEqual({
        template: 'companyDetails',
        name: 'companyDetails',
        dataProductId: 'companySettingsDetailsLink',
      });
    });

    it('should not add company details link when feature flag is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      jest.spyOn(userCompanySettingsFeatures, 'companyDetails').mockReturnValue(true);

      createComponent();

      const companyLinks = component.settingsToolbarSections[1].links;
      expect(companyLinks.find((link) => link.template === 'companyDetails')).toBeUndefined();
    });

    it('should not add company details link when feature is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(userCompanySettingsFeatures, 'companyDetails').mockReturnValue(false);

      createComponent();

      const companyLinks = component.settingsToolbarSections[1].links;
      expect(companyLinks.find((link) => link.template === 'companyDetails')).toBeUndefined();
    });

    it('should add AI symbol library link when feature is enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolLibrary').mockReturnValue(true);

      createComponent();

      const companyLinks = component.settingsToolbarSections[1].links;
      expect(companyLinks.find((link) => link.template === 'aiSymbolLibrary')).toEqual({
        template: 'aiSymbolLibrary',
        name: 'aiSymbolLibrary',
        dataProductId: 'companySettingsAiSymbolLibraryLink',
      });
    });

    it('should not add AI symbol library link when feature is disabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiSymbolLibrary').mockReturnValue(false);

      createComponent();

      const companyLinks = component.settingsToolbarSections[1].links;
      expect(companyLinks.find((link) => link.template === 'aiSymbolLibrary')).toBeUndefined();
    });
  });

  describe('settings updates', () => {
    it('should call update user settings when performance settings change has value', () => {
      createComponent().onPerformanceSettingsChanged({
        value: { performanceSettings: settingsData.performanceSettings },
      });

      expectUpdateUserSettings('performanceSettings', settingsData.performanceSettings);
    });

    it('should call update user settings when performance settings change has no value', () => {
      createComponent().onPerformanceSettingsChanged({ value: null });

      expectUpdateUserSettings('performanceSettings', undefined);
    });

    it('should call update user settings when keyboard shortcuts are saved', () => {
      createComponent().onSaveKeyboardShortcuts({ keyboardShortcuts: settingsData.keyboardShortcuts });

      expectUpdateUserSettings('keyboardShortcuts', settingsData.keyboardShortcuts);
    });

    it('should call update user settings when keyboard shortcuts are null', () => {
      createComponent().onSaveKeyboardShortcuts({ keyboardShortcuts: null });

      expectUpdateUserSettings('keyboardShortcuts', null);
    });
  });

  describe('navigation and selection', () => {
    it('should call location back when goBack is triggered', () => {
      createComponent();

      component.goBack();

      expect(location.back).toHaveBeenCalled();
    });

    it('should update selected setting when onSelectSetting is called', () => {
      createComponent().onSelectSetting('keyboardShortcutsSettings.keyboardShortcuts');

      expect(component.selectedSettingLink).toBe('keyboardShortcutsSettings.keyboardShortcuts');
    });
  });

  describe('template rendering', () => {
    it('should render layer templates panel when layer templates setting is selected', () => {
      createComponent();
      component.onSelectSetting('canvasSettings.layerTemplatesSettings');
      fixture.detectChanges();

      const layerTemplatesPanel = fixture.debugElement.query(By.css('#layer-templates-settings'));
      expect(layerTemplatesPanel).toBeTruthy();
    });
  });
});
