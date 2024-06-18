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
          case 'mechanical':
            return of('Mechanical');
          case 'electrical':
            return of('Electrical');
          case 'hvac':
            return of('HVAC');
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

    it('should NOT offer the HVAC industry if the hvacIndustryEnabled$ is not enabled', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
        { industry: DiscriminatorIndustry.Electrical, checked: false, localisedIndustry: 'Electrical' },
      ]);
    });

    it('should offer the HVAC industry if the hvacIndustryEnabled$ is enabled', () => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.hvacIndustryEnabled$ = of(true);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
        { industry: DiscriminatorIndustry.Electrical, checked: false, localisedIndustry: 'Electrical' },
        { industry: DiscriminatorIndustry.HVAC, checked: false, localisedIndustry: 'HVAC' },
      ]);
    });

    it('should set industry checked to the current industry if selectedIndustries is empty', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({
        region: 'UK',
        selectedIndustries: [],
        industry: DiscriminatorIndustry.Electrical,
      } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
        { industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: 'Electrical' },
      ]);
    });

    it('should set industry checked to the current industry if selectedIndustries is null', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({
        region: 'UK',
        selectedIndustries: null,
        industry: DiscriminatorIndustry.Electrical,
      } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
        { industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: 'Electrical' },
      ]);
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

    it('should set industry checked to true if the industry is in the selectedIndustries list ', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);

      appSettingsFacade.applicationSettings$ = of({
        region: 'UK',
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
        industry: DiscriminatorIndustry.Electrical,
      } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        { industry: DiscriminatorIndustry.Mechanical, checked: true, localisedIndustry: 'Mechanical' },
        { industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: 'Electrical' },
      ]);
    });

    [
      {
        industry: null,
        selectedIndustries: null,
        isHvacEnabled: false,
        preSelectedIndustries: [DiscriminatorIndustry.Mechanical],
        expectedIndustries: [
            { industry: DiscriminatorIndustry.Mechanical, checked: true, localisedIndustry: 'Mechanical' },
            { industry: DiscriminatorIndustry.Electrical, checked: false, localisedIndustry: 'Electrical' },
        ]
      },
      {
        industry: null,
        selectedIndustries: null,
        isHvacEnabled: true,
        preSelectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.HVAC],
        expectedIndustries: [
            { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
            { industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: 'Electrical' },
            { industry: DiscriminatorIndustry.HVAC, checked: true, localisedIndustry: 'HVAC' },
        ]
      },
      {
        industry: null,
        selectedIndustries: [],
        isHvacEnabled: true,
        preSelectedIndustries: [DiscriminatorIndustry.HVAC],
        expectedIndustries: [
            { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
            { industry: DiscriminatorIndustry.Electrical, checked: false, localisedIndustry: 'Electrical' },
            { industry: DiscriminatorIndustry.HVAC, checked: true, localisedIndustry: 'HVAC' },
        ]
      },
      {
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [],
        preSelectedIndustries: [DiscriminatorIndustry.HVAC], // Doesn't check HVAC since the industry is set
        isHvacEnabled: true,
        expectedIndustries: [
            { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
            { industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: 'Electrical' },
            { industry: DiscriminatorIndustry.HVAC, checked: false, localisedIndustry: 'HVAC' },
        ]
      },
      {
        industry: null,
        selectedIndustries: [],
        preSelectedIndustries: [DiscriminatorIndustry.HVAC], // Doesn't check HVAC since isHvacEnabled is false
        isHvacEnabled: false,
        expectedIndustries: [
            { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
            { industry: DiscriminatorIndustry.Electrical, checked: false, localisedIndustry: 'Electrical' },
        ]
      },
      {
        industry: null,
        selectedIndustries: [DiscriminatorIndustry.Electrical],
        preSelectedIndustries: [DiscriminatorIndustry.Mechanical], // Doesn't check HVAC since Electrical is selected
        isHvacEnabled: true,
        expectedIndustries: [
            { industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: 'Mechanical' },
            { industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: 'Electrical' },
            { industry: DiscriminatorIndustry.HVAC, checked: false, localisedIndustry: 'HVAC' },
        ]
      },
    ].forEach((testData) => {
      it('should set industries based on the preselected industries', () => {
        const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacade.applicationSettings$ = of({
          region: 'UK',
          selectedIndustries: testData.selectedIndustries,
          industry: testData.industry,
        } as ApplicationSettings);

        const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
        activatedRoute.snapshot.data.regionAndIndustries = {
          preSelectedIndustries: testData.preSelectedIndustries
        };

        const appSettingsStateService = TestBed.inject(StateService);
        appSettingsStateService.hvacIndustryEnabled$ = of(testData.isHvacEnabled);

        const fixture = TestBed.createComponent(RegionSelectionComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.industries).toEqual(testData.expectedIndustries);
      })
    });

    [
      {
        inputIsIndustrySelectionEnabled: true,
        expectedIsIndustrySelectionEnabled: true,
      },
      {
        inputIsIndustrySelectionEnabled: undefined,
        expectedIsIndustrySelectionEnabled: true,
      },
      {
        inputIsIndustrySelectionEnabled: null,
        expectedIsIndustrySelectionEnabled: true,
      },
      {
        inputIsIndustrySelectionEnabled: false,
        expectedIsIndustrySelectionEnabled: false,
      },
    ].forEach((testData) => {
      it('should set isIndustrySelectionEnabled based on the appSettingsStateService value', () => {
        const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacade.applicationSettings$ = of({
          region: 'UK',
          selectedIndustries: [DiscriminatorIndustry.Mechanical],
          industry: null,
        } as ApplicationSettings);

        const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
        activatedRoute.snapshot.data.regionAndIndustries = {
          isIndustrySelectionEnabled: testData.inputIsIndustrySelectionEnabled
        };

        const fixture = TestBed.createComponent(RegionSelectionComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.isIndustrySelectionEnabled ).toEqual(testData.expectedIsIndustrySelectionEnabled );
      })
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
        const facadeSpy = spyOn(appSettingsFacade, 'buildApplicationSettingsByRegion');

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

    it('should populate industry options on init', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toBeDefined();

      expect(component.industries.length).toEqual(2);
      expect(component.industries.findIndex((option) => option.industry === 'Mechanical')).not.toEqual(-1);
      expect(component.industries.findIndex((option) => option.industry === 'Electrical')).not.toEqual(-1);
    });

    [
      { region: 'UK', selectedIndustries: [DiscriminatorIndustry.Electrical], isSubmitEnabled: true },
      {
        region: 'UK',
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
        isSubmitEnabled: true,
      },
      {
        region: null,
        selectedIndustries: [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
        isSubmitEnabled: false,
      },
      {
        region: null,
        selectedIndustries: null,
        isSubmitEnabled: false,
      },
      {
        region: 'US',
        selectedIndustries: null,
        isSubmitEnabled: false,
      },
      {
        region: 'US',
        selectedIndustries: [],
        isSubmitEnabled: false,
      },
    ].forEach((testData) => {
      it(`should set isSubmitEnabled to ${testData.isSubmitEnabled} when region=${
        testData.region
      } and selectedIndustries= ${JSON.stringify(testData.selectedIndustries)}`, () => {
        const fixture = TestBed.createComponent(RegionSelectionComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.applicationSettingsModel.region = testData.region as Region;
        component.applicationSettingsModel.selectedIndustries = testData.selectedIndustries;
        component.isSubmitEnabled = false;

        component.onRegionChanged(null);

        expect(component.isSubmitEnabled).toEqual(testData.isSubmitEnabled);
      });
    });

    it('should set isRegionSaved true on init', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of({ region: 'UK' } as ApplicationSettings);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isRegionSaved).toBeTrue();
    });

    it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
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
      fixture.detectChanges();

      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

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

  describe('onSelectedIndustriesChanged', () => {
    it('should add the industry to the set of selected industries if checked and set isSubmitEnabled to true', () => {
      const event = {
        target: {
          checked: true,
        },
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = false;
      component.applicationSettingsModel = {
        region: 'UK',
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as ApplicationSettings;

      component.onSelectedIndustriesChanged(event, DiscriminatorIndustry.Electrical);

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.Electrical,
      ]);
      expect(component.isSubmitEnabled).toEqual(true);
    });

    it('should ignore the industry and not add twice to the list if it checked and already exists in the selected industry list and also set isSubmitEnabled to true', () => {
      const event = {
        target: {
          checked: true,
        },
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = false;
      component.applicationSettingsModel = {
        region: 'UK',
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as ApplicationSettings;

      component.onSelectedIndustriesChanged(event, DiscriminatorIndustry.Mechanical);

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Mechanical]);
      expect(component.isSubmitEnabled).toEqual(true);
    });

    it('should remove the industry from the set of selected industries if unchecked and set isSubmitEnabled to false if there are no selected industries', () => {
      const event = {
        target: {
          checked: false,
        },
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = true;
      component.applicationSettingsModel = {
        region: 'UK',
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as ApplicationSettings;

      component.onSelectedIndustriesChanged(event, DiscriminatorIndustry.Mechanical);

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([]);
      expect(component.isSubmitEnabled).toEqual(false);
    });

    it('should remove the industry from the set of selected industries if unchecked and set isSubmitEnabled to true if other industries are still available', () => {
      const event = {
        target: {
          checked: false,
        },
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = true;
      component.applicationSettingsModel = {
        region: 'UK',
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      } as ApplicationSettings;

      component.onSelectedIndustriesChanged(event, DiscriminatorIndustry.Mechanical);

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
      expect(component.isSubmitEnabled).toEqual(true);
    });

    it('should remove the industry from the set of selected industries if unchecked and set isSubmitEnabled to false when region is not provided even if other industries are still available', () => {
      const event = {
        target: {
          checked: false,
        },
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = true;
      component.applicationSettingsModel = {
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
      } as ApplicationSettings;

      component.onSelectedIndustriesChanged(event, DiscriminatorIndustry.Mechanical);

      expect(component.applicationSettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
      expect(component.isSubmitEnabled).toEqual(false);
    });
  });

  describe('translocoScopeLoader', () => {
    it('should lazy load translations for the correct scope', () => {
      const expectedScope = { scope: featureScopeName };
      let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
      translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

      const transloco = TestBed.inject(TranslocoService);
      const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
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

  describe('initIndustries', () => {
    it('should correctly map the Industries to the correct localization when HVAC is enabled', () => {
      const expectedPairs = [
        { industry: 'Mechanical', localisedIndustry: 'Mechanical', checked: false },
        { industry: 'Electrical', localisedIndustry: 'Electrical', checked: false },
        { industry: 'HVAC', localisedIndustry: 'HVAC', checked: false },
      ];
      const IsHvacEnabled = true;
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.applicationSettingsModel.selectedIndustries = [];

      component.initIndustries(IsHvacEnabled);

      expect(component.industries).toEqual(expectedPairs);
    });

    it('should correctly map the Industries to the correct localization when HVAC is disabled', () => {
      const expectedPairs = [
        { industry: 'Mechanical', localisedIndustry: 'Mechanical', checked: false },
        { industry: 'Electrical', localisedIndustry: 'Electrical', checked: false },
      ];
      const IsHvacEnabled = false;
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.applicationSettingsModel.selectedIndustries = [];

      component.initIndustries(IsHvacEnabled);

      expect(component.industries).toEqual(expectedPairs);
    });
  });
});
