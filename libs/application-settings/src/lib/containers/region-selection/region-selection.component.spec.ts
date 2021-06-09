import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { RegionSelectionComponent } from './region-selection.component';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject, of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

import { MockComponent } from 'ng-mocks';
import { ApplicationSettingsFacade } from '../../+state/application-settings.facade';
import { AppSettingsStateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';
import { BusyDirective } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsConfig } from '../../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../../config/application-settings-config.service';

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
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    const routerStub: Router = <any>{
      navigate: () => {}
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      companySettings$: of(<any>{ region: null }),
      buildCompanySettingsByRegion: () => {},
      isCompanySettingsPending$: of(false)
    };

    const appSettingsStateServiceStub: AppSettingsStateService = <any>{
      selectedCustomer$: of(<any>{ accountId: 'testId123' }),
      isIndustryRequired$: of(true),
      license$: of({
        productSku: '' // Empty productSku should not restrict the region options at all
      })
    };

    const configStub: ApplicationSettingsConfig = <any>{
      get productSkus(){
        return [<any>{}];
      },
      get trialProductSkus(){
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
        NgSelectModule
      ],
      declarations: [RegionSelectionComponent, MockComponent(BusyDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AppSettingsStateService, useValue: appSettingsStateServiceStub },
        { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
        { provide: Router, useValue: routerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => configStub },
      ]
    });
  });

  describe('in Insert mode', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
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
      expect(component.regions.findIndex(option => option.region === 'US')).not.toEqual(-1);
      expect(component.regions.findIndex(option => option.region === 'UK')).not.toEqual(-1);
      expect(component.regions.findIndex(option => option.region === 'CA')).not.toEqual(-1);
      expect(component.regions.findIndex(option => option.region === 'CH')).not.toEqual(-1);
    });

    it('should populate industry options on init', () => {
      expect(component.industries).toBeDefined();

      expect(component.industries.length).toEqual(2);
      expect(component.industries.findIndex(option => option.industry === 'Mechanical')).not.toEqual(-1);
      expect(component.industries.findIndex(option => option.industry === 'Electrical')).not.toEqual(-1);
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
      appSettingsFacade.companySettings$ = of(<any>{ region: 'UK' });

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isRegionSaved).toBeTruthy();
    });

    it('should trigger mousedownEvent onSelectClicked and localName is ng-select', () => {
      const dispatchEventFunction = event => {};
      const event = { target: { localName: 'ng-select', firstElementChild: { dispatchEvent: dispatchEventFunction } } };
      const eventSpy = spyOn(event.target.firstElementChild, 'dispatchEvent');

      component.onSelectClicked(event);

      expect(eventSpy).toHaveBeenCalled();
    });

    it('should NOT trigger mousedownEvent onSelectClicked and localName is NOT ng-select', () => {
      const dispatchEventFunction = event => {};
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

    it('goToEstimates should navigate to /estimates', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.goToEstimates();

      expect(routerSpy).toHaveBeenCalledTimes(1);
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });

  describe('in Edit mode', () => {
    beforeEach(() => {
      const appSettingsFacadeStub = {
        companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
        isCompanySettingsPending$: of(false)
      };
      const configStub: ApplicationSettingsConfig = <any>{
        get productSkus(){
          return [<any>{}];
        },
        get trialProductSkus(){
          return [<any>{}];
        }
      };
      TestBed.configureTestingModule({
        providers: [
          { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
          { provide: ApplicationSettingsConfigService, useFactory: () => configStub },
          {
            provide: Router,
            useValue: {
              navigate: () => {},
              url: '/companysettings'
            }
          }
        ]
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
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      for (let i = 0; i < component.industryRegions.length; i++) {
        expect(component.regions.find(x => x.region === component.industryRegions[i])).toBeTruthy();
      }
    });

    it('should restrict options for "SUB-TRUEST-12M" sku', () => {
      const sku = 'SUB-TRUEST-12M';
      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.license$ = of(<any>{
        productSku: sku
      });
      
      const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(ApplicationSettingsConfigService);
      spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue([<any>{ sku: sku, product: 'TRUEST', regions: ['US', 'CA'] }]);
      
      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedOptions = component.skuRegionMappings.find(s => s.sku === sku).regions;

      expect(component.regions.length).toEqual(expectedOptions.length);

      for (let i = 0; i < expectedOptions.length; i++) {
        expect(component.regions.find(x => x.region === expectedOptions[i])).toBeTruthy();
      }
    });

    it('should restrict options for "SOF-TRUEST-TRIAL" sku', () => {
      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.license$ = of(<any>{
        productSku: 'SOF-TRUEST-TRIAL'
      });

      const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(ApplicationSettingsConfigService);
      spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue([<any>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', regions: ['US', 'CA'] }]);

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedOptions = component.skuRegionMappings.find(s => s.sku === 'SOF-TRUEST-TRIAL').regions;

      expect(component.regions.length).toEqual(expectedOptions.length);

      for (let i = 0; i < expectedOptions.length; i++) {
        expect(component.regions.find(x => x.region === expectedOptions[i])).toBeTruthy();
      }
    });

    it('should restrict options for "SUB-TRIMMET-BR-12M" sku', () => {
      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.license$ = of(<any>{
        productSku: 'SUB-TRIMMET-BR-12M'
      });

      const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(ApplicationSettingsConfigService);
      spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue([<any>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRUEST', regions: [ 'UK', 'CH' ] }]);

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedOptions = component.skuRegionMappings.find(s => s.sku === 'SUB-TRIMMET-BR-12M').regions;

      expect(component.regions.length).toEqual(expectedOptions.length);

      for (let i = 0; i < expectedOptions.length; i++) {
        expect(component.regions.find(x => x.region === expectedOptions[i])).toBeTruthy();
      }
    });

    it('should restrict options for "SOF-TRIMMET-BR-TRIAL" sku', () => {
      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.license$ = of(<any>{
        productSku: 'SOF-TRIMMET-BR-TRIAL'
      });

      const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(ApplicationSettingsConfigService);
      spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue([<any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRUEST', regions: [ 'UK', 'CH' ] }]);

      fixture = TestBed.createComponent(RegionSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedOptions = component.skuRegionMappings.find(s => s.sku === 'SOF-TRIMMET-BR-TRIAL').regions;

      expect(component.regions.length).toEqual(expectedOptions.length);

      for (let i = 0; i < expectedOptions.length; i++) {
        expect(component.regions.find(x => x.region === expectedOptions[i])).toBeTruthy();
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
      component.isCompanySettingsPending$.subscribe(result => emits.push(result));

      companySettingsPending.next(true);
      fixture.destroy();
      companySettingsPending.next(false);

      expect(emits.length).toEqual(2);
      expect(emits[0]).toBeFalsy();
      expect(emits[1]).toBeTruthy();
    });
  });

  it('should set companySettingsModel.estimationSettings with values from application settings on init', () => {
    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const expectedEstimationSettings = { wbsForestId : "WbsCustomerForest" };
    appSettingsFacade.companySettings$ = of(<any>{ region: 'UK', estimationSettings: expectedEstimationSettings });

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.companySettingsModel.estimationSettings).toEqual(expectedEstimationSettings);
  });

  it('should set skuRegionMappings', () => {
    const productSkus = [
      <any>{ sku: 'SUB-TRIMMET-BR-12M', product: 'TRUEST', regions: [ 'UK', 'CH' ] },
      <any>{ sku: 'SUB-TRUEST-12M', product: 'TRUEST', regions: [ 'US', 'CA' ] },
    ];
    const trialProductSkus = [
      <any>{ sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRUEST', regions: [ 'UK', 'CH' ] },
      <any>{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST', regions: [ 'US', 'CA' ] },
    ];
    
    const applicationSettingsConfigService: ApplicationSettingsConfig = TestBed.inject(ApplicationSettingsConfigService);
    spyOnProperty(applicationSettingsConfigService, 'productSkus').and.returnValue(productSkus);
    spyOnProperty(applicationSettingsConfigService, 'trialProductSkus').and.returnValue(trialProductSkus);

    fixture = TestBed.createComponent(RegionSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.skuRegionMappings).toBeDefined();
    expect(component.skuRegionMappings).toEqual([...productSkus, ...trialProductSkus]);
  });
});
