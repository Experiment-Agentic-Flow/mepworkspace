import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { RegionSelectionComponent } from './region-selection.component';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';

import { MockDirective } from 'ng-mocks';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';
import { AppSettingsStateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';
import { BusyDirective } from '@hcworkspace/shared/legacy/utils-common';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsConfig } from '../../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../../config/application-settings-config.service';
import { using } from 'jasmine-test-cases';

describe('RegionSelectionComponent', () => {
  let component: RegionSelectionComponent;
  let fixture: ComponentFixture<RegionSelectionComponent>;

  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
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

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      companySettings$: of(<any>{ region: null, selectedIndustries: [] }),
      buildCompanySettingsByRegion: () => {},
      isCompanySettingsPending$: of(false),
    };

    const appSettingsStateServiceStub: AppSettingsStateService = <any>{
      customerId$: of('testId123'),
      isIndustryRequired$: of(true),
      productSku$: of(''), // Empty productSku should not restrict the region options at all
      appUserRoutePath$: of(),
      improveIndustrySelectionEnabled$: of(false)
    };

    const configStub: ApplicationSettingsConfig = <any>{
      get productSkus() {
        return [<any>{}];
      },
      get trialProductSkus() {
        return [<any>{}];
      },
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule,
        DevextremeTestDoublesModule,
        FormsModule,
        CommonModule,
        NgSelectModule,
      ],
      declarations: [RegionSelectionComponent, MockDirective(BusyDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AppSettingsStateService, useValue: appSettingsStateServiceStub },
        { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
        { provide: Router, useValue: routerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => configStub },
      ],
    });
  });

  describe('All modes', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    [true, false].forEach((value) =>
      it(`should set the value improveIndustrySelectionEnabled to be the ${value} of improveIndustrySelectionEnabled$`, () => {
        const appSettingsStateService = TestBed.inject(AppSettingsStateService);
        appSettingsStateService.improveIndustrySelectionEnabled$ = of(value);
        fixture = TestBed.createComponent(RegionSelectionComponent);
        component = fixture.componentInstance;

        fixture.detectChanges();
        
        expect(component.improveIndustrySelectionEnabled).toBe(value);
      })
    );

    it('should set industry checked to the current industry if selectedIndustries is empty', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ 
        region: 'UK', 
        selectedIndustries:[],
        industry: DiscriminatorIndustry.Electrical 
      });

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        {industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: undefined}, 
        {industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: undefined}
      ]);
    });

    it('should set industry checked to the current industry if selectedIndustries is null', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ 
        region: 'UK', 
        selectedIndustries:null,
        industry: DiscriminatorIndustry.Electrical 
      });

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        {industry: DiscriminatorIndustry.Mechanical, checked: false, localisedIndustry: undefined}, 
        {industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: undefined}
      ]);
    });

    it('should set selectedIndustry to an empty array if the current industry isnt set and the selectedIndustries is null', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ 
        region: 'UK', 
        selectedIndustries:null,
        industry: undefined
      });

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.companySettingsModel.selectedIndustries).toEqual([]);
    });
    
    it('should set industry checked to true if the industry is in the selectedIndustries list ', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ 
        region: 'UK', 
        selectedIndustries:[DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical],
        industry: DiscriminatorIndustry.Electrical  
      });

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.industries).toEqual([
        {industry: DiscriminatorIndustry.Mechanical, checked: true, localisedIndustry: undefined}, 
        {industry: DiscriminatorIndustry.Electrical, checked: true, localisedIndustry: undefined}
      ]);
    });
  });

  describe('in Insert mode', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should set companySettingsModel default values on init', () => {
      expect(component.companySettingsModel).toBeDefined();
      expect(component.companySettingsModel.regionSettings).toBeNull();
      expect(component.companySettingsModel.region).toBeNull();
      expect(component.companySettingsModel.tenant).toEqual('testId123');
    });

    it('should set translated regionsRecord options', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate');

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.regionsRecord).toBeDefined();
      expect(translationSpy).toHaveBeenCalledTimes(6);
    });

    it('should populate region options on init', () => {
      expect(component.regions).toBeDefined();

      expect(component.regions.length).toEqual(4);
      expect(component.regions.findIndex((option) => option.region === 'US')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'UK')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'CA')).not.toEqual(-1);
      expect(component.regions.findIndex((option) => option.region === 'CH')).not.toEqual(-1);
    });

    it('should populate industry options on init', () => {
      expect(component.industries).toBeDefined();

      expect(component.industries.length).toEqual(2);
      expect(component.industries.findIndex((option) => option.industry === 'Mechanical')).not.toEqual(-1);
      expect(component.industries.findIndex((option) => option.industry === 'Electrical')).not.toEqual(-1);
    });

    it('should set isIndustryEnabled to true if the selectedRegion is in industryRegions', () => {
      component.companySettingsModel.region = 'UK';
      component.industryRegions = ['UK'];
      component.isIndustryEnabled = false;

      component.onRegionChanged(null);

      expect(component.isIndustryEnabled).toEqual(true);
    });

    it('should set isSubmitEnabled to true and industry to Mechanical as default if the selectedRegion is not in industryRegions', () => {
      component.companySettingsModel.region = 'UK';
      component.companySettingsModel.industry = null;
      component.industryRegions = ['US'];
      component.isSubmitEnabled = false;

      component.onRegionChanged(null);

      expect(component.isSubmitEnabled).toEqual(true);
      expect(component.companySettingsModel.industry).toEqual('Mechanical');
    });

    it('should set isSubmitEnabled to true if the industry is already set', () => {
      component.companySettingsModel.industry = DiscriminatorIndustry.Mechanical;
      component.isSubmitEnabled = false;

      component.onIndustryChanged(null);

      expect(component.isSubmitEnabled).toEqual(true);
    });

    it('should set isRegionSaved true on init', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: 'UK', selectedIndustries:[] });

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isRegionSaved).toBeTruthy();
    });

    it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).toHaveBeenCalled();
    });

    it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
      const dispatchEventFunction = (event) => {};
      const event = { target: { localName: 'test', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).not.toHaveBeenCalled();
    });

    it('onRegionSelectionFormSubmit should call facade.buildCompanySettingsByRegion() ', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      const facadeSpy = spyOn(appSettingsFacade, 'buildCompanySettingsByRegion');

      component.companySettingsModel.region = 'UK';
      component.companySettingsModel.industry = DiscriminatorIndustry.Mechanical;
      component.onRegionSelectionFormSubmit({ preventDefault() {} });

      expect(facadeSpy).toHaveBeenCalledWith(component.companySettingsModel);
    });

    it('goToHome() should navigate to /projects when appUserRoutePath has projects', () => {
      const stateService = TestBed.inject(AppSettingsStateService);
      stateService.appUserRoutePath$ = of('projects');

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.goToHome();

      expect(routerSpy).toHaveBeenCalledWith(['projects']);
    });

    it('goToHome() should navigate to /estimates when appUserRoutePath has estimates', () => {
      const stateService = TestBed.inject(AppSettingsStateService);
      stateService.appUserRoutePath$ = of('estimates');

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.goToHome();

      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });

  describe('in Edit mode', () => {
    beforeEach(() => {
      const appSettingsFacadeStub = {
        companySettings$: of(<any>{ region: 'US', industry: 'Mechanical', selectedIndustries: [] }),
        isCompanySettingsPending$: of(false),
      };
      const configStub: ApplicationSettingsConfig = <any>{
        get productSkus() {
          return [<any>{}];
        },
        get trialProductSkus() {
          return [<any>{}];
        },
      };
      TestBed.configureTestingModule({
        providers: [
          { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
          { provide: ApplicationSettingsConfigService, useFactory: () => configStub },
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

    it('should set companySettingsModel default values on init when in edit mode', () => {
      expect(component.companySettingsModel.region).toEqual('US');
      expect(component.companySettingsModel.industry).toEqual('Mechanical');
    });
  });

  describe('Region options', () => {
    it('should not be restricted when SKU does not match any property in skuRegionMappings', () => {
      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.productSku$ = of('TEST-SKU');

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      for (let i = 0; i < component.industryRegions.length; i++) {
        expect(component.regions.find((x) => x.region === component.industryRegions[i])).toBeTruthy();
      }
    });

    using
      .cases(['SUB-TRUEST-12M', 'SOF-TRUEST-TRIAL', 'SUB-TRIMMET-BR-12M', 'SOF-TRIMMET-BR-TRIAL'])
      .it('should restrict options for sku', (currentSku) => {
        const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
        appSettingsStateService.productSku$ = of(currentSku);

        const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(
          ApplicationSettingsConfigService
        );
        const productSkus = [
          <any>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', regions: ['US', 'CA'] },
          <any>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRUEST', regions: ['UK', 'CH'] },
        ];
        const trialProductSkus = [
          <any>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', regions: ['US', 'CA'] },
          <any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRUEST', regions: ['UK', 'CH'] },
        ];

        spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue(productSkus);
        spyOnProperty(applicationSettingsConfigService, 'trialProductSkus').and.returnValue(trialProductSkus);

        fixture = TestBed.createComponent(RegionSelectionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const expectedOptions = component.skuRegionMappings.find((s) => s.sku === currentSku).regions;

        expect(component.regions.length).toEqual(expectedOptions.length);

        for (let i = 0; i < expectedOptions.length; i++) {
          expect(component.regions.find((x) => x.region === expectedOptions[i])).toBeTruthy();
        }
      });
  });

  describe('In Progress', () => {
    it('should show progress indicator when company settings having any pending actions', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacade.isCompanySettingsPending$ = of(true);

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      fixture.detectChanges();

      const busyDirective = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(busyDirective.mepBusy).toBeTruthy();
    });

    it('should stop subscription of company settings pending after component destroyed', () => {
      const companySettingsPending = new BehaviorSubject(false);
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacade.isCompanySettingsPending$ = companySettingsPending.asObservable();

      const fixture = TestBed.createComponent(RegionSelectionComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.isCompanySettingsPending$.subscribe((result) => emits.push(result));

      companySettingsPending.next(true);
      fixture.destroy();
      companySettingsPending.next(false);

      expect(emits.length).toEqual(2);
      expect(emits[0]).toBeFalsy();
      expect(emits[1]).toBeTruthy();
    });
  });

  describe('onSelectedIndustriesChanged', () => {
    it('should add the industry to the set of selected industries if checked and set isSubmitEnabled to true', () => {
      const event = {
        target: {
          checked: true }
        };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = false;
      component.companySettingsModel = <any>{selectedIndustries: [DiscriminatorIndustry.Mechanical]}
      
      component.onSelectedIndustriesChanged(event,DiscriminatorIndustry.Electrical);
      
      expect(component.companySettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Mechanical,DiscriminatorIndustry.Electrical]);
      expect(component.isSubmitEnabled).toEqual(true);
    });

    it('should remove the industry from the set of selected industries if unchecked and set isSubmitEnabled to false if no there are no selected industries', () => {
      const event = {
        target: {
          checked: false 
        }
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = true;
      component.companySettingsModel = <any>{selectedIndustries: [DiscriminatorIndustry.Mechanical]}
      
      component.onSelectedIndustriesChanged(event,DiscriminatorIndustry.Mechanical);
      
      expect(component.companySettingsModel.selectedIndustries).toEqual([]);
      expect(component.isSubmitEnabled).toEqual(false);
    });

    it('should remove the industry from the set of selected industries if unchecked and set isSubmitEnabled to true if other industries are still available', () => {
      const event = {
        target: {
          checked: false 
        }
      };

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      component.isSubmitEnabled = true;
      component.companySettingsModel = <any>{selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical]}
      
      component.onSelectedIndustriesChanged(event,DiscriminatorIndustry.Mechanical);
      
      expect(component.companySettingsModel.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
      expect(component.isSubmitEnabled).toEqual(true);
    });
  });

  it('should set companySettingsModel.estimationSettings with values from application settings on init', () => {
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const expectedEstimationSettings = { wbsForestId: 'WbsCustomerForest' };
    appSettingsFacade.companySettings$ = of(<any>{ region: 'UK', estimationSettings: expectedEstimationSettings, selectedIndustries: [] });

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.companySettingsModel.estimationSettings).toEqual(expectedEstimationSettings);
  });

  it('should set skuRegionMappings', () => {
    const productSkus = [
      <any>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRUEST', regions: ['UK', 'CH'] },
      <any>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', regions: ['US', 'CA'] },
    ];
    const trialProductSkus = [
      <any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRUEST', regions: ['UK', 'CH'] },
      <any>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', regions: ['US', 'CA'] },
    ];

    const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(
      ApplicationSettingsConfigService
    );
    spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue(productSkus);
    spyOnProperty(applicationSettingsConfigService, 'trialProductSkus').and.returnValue(trialProductSkus);

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.skuRegionMappings).toBeDefined();
    expect(component.skuRegionMappings).toEqual([...productSkus, ...trialProductSkus]);
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {    
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      spyOn(component.unsubscribe, 'next');
      
      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
    });
  });
});
