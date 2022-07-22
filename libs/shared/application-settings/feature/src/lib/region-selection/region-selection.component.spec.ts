import { MockComponent, MockService, MockDirective } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';

import { RegionSelectionComponent } from './region-selection.component';
import { StateService } from '../application-services/state.service';
import { scopeName } from '../transloco.scope';

describe('RegionSelectionComponent', () => {
  let component: RegionSelectionComponent;
  let fixture: ComponentFixture<RegionSelectionComponent>;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['ro-ro'],
        defaultLang: 'ro-ro',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const routerStub: Router = <any>{
      navigate: () => {},
    };

    const configStub: ApplicationSettingsConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, FormsModule, CommonModule, NgSelectModule],
      declarations: [RegionSelectionComponent, MockDirective(SpinnerDirective), MockComponent(NgSelectComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: StateService,
          useFactory: () =>
            MockService(StateService, {
              selectedCustomer$: of(<any>{ accountId: 'testId123' }),
              featureFlagsLoaded$: of(false),
              license$: EMPTY,
            }),
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () =>
            MockService(ApplicationSettingsFacade, {
              applicationSettings$: of(<any>{ region: null }),
              buildApplicationSettingsByRegion: () => {},
              isApplicationSettingsPending$: of(false),
            }),
        },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: ApplicationSettingsConfigService, useFactory: () => configStub },
      ],
    });
  });

  describe('in Insert mode', () => {
    it('should create', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('should set applicationSettingsModel default values on init when the customer is set', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      expect(component.applicationSettingsModel).toBeDefined();
      expect(component.applicationSettingsModel.regionSettings).toBeNull();
      expect(component.applicationSettingsModel.region).toBeNull();
      expect(component.applicationSettingsModel.tenant).toEqual('testId123');
    });

    it('should set applicationSettingsModel default values on init when the customer is not set', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomer$ = of(null);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      expect(component.applicationSettingsModel).toBeDefined();
      expect(component.applicationSettingsModel.regionSettings).toBeNull();
      expect(component.applicationSettingsModel.region).toBeNull();
      expect(component.applicationSettingsModel.tenant).toBeNull();
    });

    it('should populate region options on init', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      expect(component.regions).toBeDefined();
      expect(component.regions.length).toEqual(4);
      expect(component.regions.findIndex((option) => option.region === 'US')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'UK')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'CA')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'CH')).not.toEqual(-1);
    });

    it('should populate industry options on init', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      expect(component.industries).toBeDefined();

      expect(component.industries.length).toEqual(2);
      expect(component.industries.findIndex((option) => option.industry === 'Mechanical')).not.toEqual(-1);
      expect(component.industries.findIndex((option) => option.industry === 'Electrical')).not.toEqual(-1);
    });

    it('should call initRegions() when regions are undefined and translations for region are loaded ', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'initRegions');
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      const translations = new Map<string, any>([['en-US', { 'region.UK': 'UK' }]]);
      spyOn(translocoService, 'getTranslation').and.returnValue(translations);
      component.regions = undefined;
      fixture.detectChanges();

      expect(component.initRegions).toHaveBeenCalled();
    });

    it('should NOT call initRegions() when regions are undefined and translations for region are NOT loaded ', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'initRegions');
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      const translations = new Map<string, any>([['en-US', { 'leftNavigation.projects': 'Projects' }]]);
      spyOn(translocoService, 'getTranslation').and.returnValue(translations);
      component.regions = undefined;
      fixture.detectChanges();

      expect(component.initRegions).not.toHaveBeenCalled();
    });

    it('should set isIndustryEnabled to true if the selectedRegion is in industryRegions', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      component.applicationSettingsModel.region = 'UK';
      component.industryRegions = ['UK'];
      component.isIndustryEnabled = false;

      component.onRegionChanged(null);

      expect(component.isIndustryEnabled).toEqual(true);
    });

    it('should set isSubmitEnabled to true and industry to Mechanical as default if the selectedRegion is not in industryRegions', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      component.applicationSettingsModel.region = 'UK';
      component.applicationSettingsModel.industry = null;
      component.industryRegions = ['US'];
      component.isSubmitEnabled = false;

      component.onRegionChanged(null);

      expect(component.isSubmitEnabled).toEqual(true);
      expect(component.applicationSettingsModel.industry).toEqual('Mechanical');
    });

    it('should set isSubmitEnabled to true if the industry is already set', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      component.applicationSettingsModel.industry = DiscriminatorIndustry.Mechanical;
      component.isSubmitEnabled = false;

      component.onIndustryChanged(null);

      expect(component.isSubmitEnabled).toEqual(true);
    });

    it('should set isRegionSaved true on init', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: 'UK' });

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      expect(component.isRegionSaved).toBeTruthy();
    });

    it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).toHaveBeenCalled();
    });

    it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).not.toHaveBeenCalled();
    });

    it('onRegionSelectionFormSubmit should call facade.buildApplicationSettingsByRegion() ', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const facadeSpy = spyOn(appSettingsFacade, 'buildApplicationSettingsByRegion');

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      component.applicationSettingsModel.region = 'UK';
      component.applicationSettingsModel.industry = DiscriminatorIndustry.Mechanical;
      component.onRegionSelectionFormSubmit({ preventDefault() {} });

      expect(facadeSpy).toHaveBeenCalledWith(component.applicationSettingsModel);
    });

    it('goToHome() should navigate to /welcome when clicking on cancel button', () => {
      const configService = TestBed.inject(ApplicationSettingsConfigService);
      configService.applicationHome = 'welcome';

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.goToHome();

      expect(routerSpy).toHaveBeenCalledWith(['welcome']);
    });
  });

  describe('in Edit mode', () => {
    beforeEach(() => {
      const appSettingsFacadeStub = {
        applicationSettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
        isApplicationSettingsPending$: of(false),
      };

      TestBed.configureTestingModule({
        providers: [
          { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
          {
            provide: Router,
            useValue: {
              navigate: () => {},
              url: '/companysettings',
            },
          },
        ],
      }).compileComponents();
    });

    beforeEach(() => {
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();
    });

    it('should return true when isEditOrReset is called', () => {
      expect(component.isEditOrReset).toBe(true);
    });

    it('should set applicationSettingsModel default values on init when in edit mode', () => {
      expect(component.applicationSettingsModel.region).toEqual('US');
      expect(component.applicationSettingsModel.industry).toEqual('Mechanical');
    });
  });

  describe('In Progress', () => {
    it('should show progress indicator when application settings having any pending actions', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacade.isApplicationSettingsPending$ = of(true);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      spyOn(component, 'verifyTranslationsLoaded').and.returnValue(false);
      fixture.detectChanges();

      const busyDirective = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busyDirective.mepSpinner).toBeTruthy();
    });
  });
});
