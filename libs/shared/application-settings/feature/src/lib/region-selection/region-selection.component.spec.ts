import { CommonModule, Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE, ProviderScope } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { ApplicationSettingsConfig, ApplicationSettingsConfigService, ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, DiscriminatorIndustry, Region } from '@hcworkspace/shared/application-settings/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

import { StateService } from '../application-services/state.service';
import { featureScopeName } from '../transloco.scope';
import { RegionSelectionComponent } from './region-selection.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('RegionSelectionComponent', () => {
  let component: RegionSelectionComponent;
  let fixture: ComponentFixture<RegionSelectionComponent>;
  let location: Location;

  beforeEach(() => {
    const scopes = [];
    const translocoServiceStub: TranslocoService = {
      selectTranslate(key) {
        switch (key) {
          case 'UK':
            return of('United Kingdom');
          case 'US':
            return of('United States');
          case 'CA':
            return of('Canada');
        }
        return of('');
      },
      config: {
        availableLangs: ['ro-ro'],
        defaultLang: 'ro-ro',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    } as unknown as TranslocoService;

    const routerStub: Router = <any>{
      navigate: () => {},
    };

    const activatedRouteStub: ActivatedRoute = <any>{
      snapshot: {
        data: {
          regionAndIndustries: undefined
        },
      },
    };

    const config: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionKeys: ['UK', 'US', 'CA'],
    };

    location = MockService(Location);
    spyOnAllFunctions(location);

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        FormsModule,
        CommonModule,
        NgSelectModule
      ],
      declarations: [RegionSelectionComponent, MockDirective(SpinnerDirective), MockComponent(NgSelectComponent)],
      providers: [
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        {
          provide: StateService,
          useFactory: () =>
            MockService(StateService, {
              customer$: of(<any>{ accountId: 'testId123' }),
              hvacIndustryEnabled$: of(false),
            }),
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () =>
            MockService(ApplicationSettingsFacade, {
              applicationSettings$: of({ region: null } as ApplicationSettings),
              buildApplicationSettingsByRegion: () => {},
              isApplicationSettingsPending$: of(false),
            }),
        },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        { provide: Location, useValue: location },
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
      ],
    });
  });

  describe('All modes', () => {
    it('should create', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      expect(component).toBeTruthy();
    });

    it('should set selectedIndustries to an empty array if current industry has not been set', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({
        region: 'UK',
        selectedIndustries: null,
        industry: null,
      } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.applicationSettingsModel.selectedIndustries.length).toEqual(0);
    });

    it('should set selectedIndustries to the current industry if an industry has been set', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({
        region: 'UK',
        selectedIndustries: null,
        industry: DiscriminatorIndustry.Electrical,
      } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
    });

    it('should set selectedIndustries to the current industry if an industry has been set, when selectedIndustries=[]', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({
        region: 'UK',
        selectedIndustries: [],
        industry: DiscriminatorIndustry.Electrical,
      } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
    });

    it('should set selectedIndustries to all industries when the company data is setting up', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({
        region: undefined,
        selectedIndustries: [],
        industry: undefined,
      } as ApplicationSettings);

      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/region');

      const facadeSpy = jest.spyOn(appSettingsFacade, 'buildApplicationSettingsByRegion');

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRegionSelectionFormSubmit({ preventDefault() {} });

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.HVAC]);
      expect(component.applicationSettingsModel.industry).toEqual(DiscriminatorIndustry.Electrical);
      expect(facadeSpy).toHaveBeenCalledWith(component.applicationSettingsModel);
    });

    [
      {
        industry: DiscriminatorIndustry.Mechanical,
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
        expectedIndustry: DiscriminatorIndustry.Mechanical,
      },
      {
        industry: DiscriminatorIndustry.HVAC,
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.HVAC],
        expectedIndustry: DiscriminatorIndustry.HVAC,
      },
      {
        industry: DiscriminatorIndustry.Mechanical,
        selectedIndustries: [DiscriminatorIndustry.Electrical],
        expectedIndustry: DiscriminatorIndustry.Electrical,
      },
      {
        industry: null,
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
        expectedIndustry: DiscriminatorIndustry.Mechanical,
      },
      {
        industry: undefined,
        selectedIndustries: [DiscriminatorIndustry.HVAC, DiscriminatorIndustry.Electrical],
        expectedIndustry: DiscriminatorIndustry.HVAC,
      },
    ].forEach((testData) => {
      it('onRegionSelectionFormSubmit should make sure applicationSettingsModel.industry is one of selectedIndustries', () => {
        const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        const facadeSpy = jest.spyOn(appSettingsFacade, 'buildApplicationSettingsByRegion');

        const fixture = TestBed.createComponent(RegionSelectionComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.applicationSettingsModel.region = 'UK';
        component.applicationSettingsModel.industry = testData.industry;
        component.applicationSettingsModel.selectedIndustries = testData.selectedIndustries;
        component.onRegionSelectionFormSubmit({ preventDefault() {} });

        component.applicationSettingsModel.industry = testData.expectedIndustry;
        expect(facadeSpy).toHaveBeenCalledWith(component.applicationSettingsModel);
      })
    });
  });

  describe('in Insert mode', () => {
    it('should create', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('should set applicationSettingsModel default values on init when the customer is set', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.applicationSettingsModel).toBeDefined();
      expect(component.applicationSettingsModel.regionSettings).toBeNull();
      expect(component.applicationSettingsModel.region).toBeNull();
      expect(component.applicationSettingsModel.tenant).toEqual('testId123');
      expect(component.applicationSettingsModel.selectedIndustries).toEqual([]);
    });

    it('should set applicationSettingsModel default values on init when the customer is not set', () => {
      const stateService = TestBed.inject(StateService);
      stateService.customer$ = of(null);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.applicationSettingsModel).toBeDefined();
      expect(component.applicationSettingsModel.regionSettings).toBeNull();
      expect(component.applicationSettingsModel.region).toBeNull();
      expect(component.applicationSettingsModel.tenant).toBeNull();
      expect(component.applicationSettingsModel.selectedIndustries).toEqual([]);
    });

    it('should populate region options on init', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.regions).toBeDefined();
      expect(component.regions.length).toEqual(3);
      expect(component.regions.findIndex((option) => option.region === 'US')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'UK')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'CA')).not.toEqual(-1);
    });

    [
      {
        region: 'UK',
        isSubmitDisabled: false,
      },
      {
        region: null,
        isSubmitDisabled: true,
      }
    ].forEach((testData) => {
      it(`should set isSubmitDisabled to ${testData.isSubmitDisabled} when region=${
        testData.region
      }`, () => {
        const fixture = TestBed.createComponent(RegionSelectionComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.applicationSettingsModel.region = testData.region as Region;
        component.isSubmitDisabled = false;

        component.onRegionChanged(null);

        expect(component.isSubmitDisabled).toEqual(testData.isSubmitDisabled);
      });
    });

    it('should set isRegionSaved true on init', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({ region: 'UK' } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isRegionSaved).toBe(true);
    });

    it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = jest.spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).toHaveBeenCalled();
    });

    it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = jest.spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).not.toHaveBeenCalled();
    });

    it('goToHome() should navigate back when clicking on cancel button', () => {
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.goToHome();

      expect(location.back).toHaveBeenCalled();
    });
  });

  describe('in Edit mode', () => {
    beforeEach(() => {
      const appSettingsFacadeStub = {
        applicationSettings$: of({ region: 'US', industry: 'Mechanical' } as ApplicationSettings),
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

  it('should set estimationSettings from ApplicationSettings state', () => {
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    appSettingsFacade.applicationSettings$ = of({
      region: 'UK',
      selectedIndustries: null,
      industry: DiscriminatorIndustry.Electrical,
      estimationSettings: { wbsForestId: 'forestId1'}
    } as ApplicationSettings);

    const fixture = TestBed.createComponent(RegionSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.applicationSettingsModel.estimationSettings).toEqual({ wbsForestId: 'forestId1'});
  });

  describe('In Progress', () => {
    it('should show progress indicator when application settings having any pending actions', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacade.isApplicationSettingsPending$ = of(true);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const busyDirective = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busyDirective.mepSpinner).toBeTruthy();
    });
  });

  describe('translocoScopeLoader', () => {
    it('should lazy load translations for the correct scope', () => {
      const expectedScope = { scope: featureScopeName };
      let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
      translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

      const transloco = TestBed.inject(TranslocoService);
      const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
    });
  });

  describe('initRegions', () => {
    it('should correctly map the regions to the correct localization and sort them by localisedRegion', () => {
      const expectedPairs: { region: string; localisedRegion: string }[] = [
        { region: 'CA', localisedRegion: 'Canada' },
        { region: 'UK', localisedRegion: 'United Kingdom' },
        { region: 'US', localisedRegion: 'United States' },
      ];
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;

      component.initRegions();

      expect(component.regions).toEqual(expectedPairs);
    });
  });
});
