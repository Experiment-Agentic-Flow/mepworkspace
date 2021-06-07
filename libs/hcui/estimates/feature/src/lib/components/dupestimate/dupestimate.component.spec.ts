import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DupestimateComponent } from './dupestimate.component';
import { DevextremeTestDoublesModule, DxiItemTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { of, EMPTY } from 'rxjs';
import { Store } from '@ngrx/store';
import { hot } from 'jasmine-marbles';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import {
  DuplicateEstimateViewModel,
  Estimate,
  draft,
  LaborUnits
} from '@hcworkspace/hcui/estimates/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Currency, DateutilsService } from '@hcworkspace/utils-common';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service'
import { version } from 'punycode';

describe('DupestimateComponent', () => {
  let component: DupestimateComponent;
  let fixture: ComponentFixture<DupestimateComponent>;

  beforeEach(async(() => {
    const storeStub = {
      select() {
        return of();
      },
      pipe() { },
      dispatch() { }
    };

    const estimateFacadeStub = {
      allEstimates$: of([]),
      loaded$: of(),
      get estimateDuplicatePopupVisibleStatus$() {
        return of(false);
      },
      createEstimate: () => { },
      editEstimate: () => { }
    };

    const dateUtilsServiceStub = {
      compareDate: () => 0,
      addDays: () => 0
    };

    const estimateStateServiceStub = {
      isEUContent$: EMPTY,
      featureMCAALabor$: EMPTY,
      featureFlagData$: of({ TruEst_Schedule_Items: true }),
      region$: of({}),
      industry$: of({}),
      mcaaAuthDetails$: of({})
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, FeatureToggleModule],
      declarations: [DupestimateComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: DateutilsService, useFactory: () => dateUtilsServiceStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: Router, useValue: {} },
        { provide: StateService, useFactory: () => estimateStateServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set originalEstimate to the estimate with the id in the model', () => {
    const stateService: StateService = TestBed.inject(StateService);
    
    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-1', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const emits = [];
    component.disableLabor$.subscribe(v => emits.push(v));
   expect(component.originalEstimate).toEqual(<any>{ id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor });
  });


  it('should emit on submit', () => {
    spyOn(component.duplicateComplete, 'emit');
    component.model = new DuplicateEstimateViewModel('a', 'user', 'en');
    component.duplicateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    component.onFormSubmit({ preventDefault() { } });
    fixture.detectChanges();
    expect(component.duplicateComplete.emit).toHaveBeenCalled();
  });

  it('shouid emit on cancel', () => {
    spyOn(component.duplicateComplete, 'emit');
    component.model = new DuplicateEstimateViewModel('a', 'user', 'en');
    component.duplicateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    component.onCancel();
    fixture.detectChanges();
    expect(component.duplicateComplete.emit).toHaveBeenCalled();
  });

  it('should validate CallBack Estimate name Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'def',
      isDeleted: false,
      projectId: '',
      estimateid: 'string', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      isFinalPricingLoaded: false,
      contentLanguage: 'en'
    };

    const allEstimates = [est];

    component.alive = true;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const res = component.validateCallBackEstimateNameNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(res).toBeTruthy();
  }));

  it('should return false if CallBack Estimate name Not Taken', async(() => {
    const estimate: Estimate = {
      id: 'abc',
      name: 'ekp',
      isDeleted: false,
      projectId: '',
      estimateid: 'string', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      isFinalPricingLoaded: false,
      contentLanguage: 'en'
    };

    const allEstimates = [estimate];

    component.alive = true;
    component.estimates = allEstimates;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const callbackResult = component.validateCallBackEstimateNameNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(callbackResult).toBeFalsy();
  }));

  it('should validate CallBack EstimateId Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'string',
      isDeleted: false,
      projectId: '',
      estimateid: 'string', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      isFinalPricingLoaded: false,
      contentLanguage: 'en'
    };

    const allEstimates = [est];

    component.alive = true;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const res = component.validateCallBackEstimateIdNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(res).toBeTruthy();
  }));

  it('should return false if CallBack Estimate id Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'ekp',
      isDeleted: false,
      projectId: '',
      estimateid: 'id1', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      isFinalPricingLoaded: false,
      contentLanguage: 'en'
    };

    const allEstimates = [est];

    component.alive = true;
    component.estimates = allEstimates;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const callbackResult = component.validateCallBackEstimateIdNotTaken({ isValid: true, value: 'id1' });
    fixture.detectChanges();
    expect(callbackResult).toBeFalsy();
  }));

  it('should validate CallBack Estimate date is in range when duplicating an estimate', async(() => {
    const mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    const minDate = mindate;
    component.model = new DuplicateEstimateViewModel('a', 'user', 'en');
    component.model.dueDate = minDate;

    fixture.detectChanges();

    component.alive = true;

    const callbackResult = component.validateCallBackDateRangeValid({ isValid: true, value: component.model.dueDate });
    fixture.detectChanges();
    expect(callbackResult).toBeTruthy();
  }));

  it('should validate CallBack Estimate date is outside range when duplicating an estimate', async(() => {
    const mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    const _24HoursInMilliseconds = 86400000;
    const maxdate = new Date(mindate.getTime() + 365 * _24HoursInMilliseconds);
    component.model = new DuplicateEstimateViewModel('a', 'user', 'en');
    component.model.dueDate = maxdate;

    fixture.detectChanges();

    component.alive = true;

    const dateUiltsStub: any = TestBed.inject(DateutilsService);
    const dateUtilsSpy = spyOn(dateUiltsStub, 'compareDate').and.callFake(() => { });
    const args = { isValid: true, value: maxdate };
    const callbackResult = component.validateCallBackDateRangeValid(args);

    fixture.detectChanges();
    expect(dateUtilsSpy).toHaveBeenCalled();
    expect(callbackResult).toBeTruthy();
  }));


  it('should disable labor option when labor units are MCAA labor and MCAA token has expired', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureMCAALabor$ = of(true);
    stateService.mcaaAuthDetails$ = of({
      mcaaToken: 'test-token',
      mcaaLinkDate: undefined,
      mcaaTokenExpired: true
    });

    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-2', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const emits = [];
    component.disableLabor$.subscribe(v => emits.push(v));
    expect(emits[0]).toEqual(true);
  });

  it('should display labor disabled label when labor units are MCAA labor and MCAA token has expired', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureMCAALabor$ = of(true);
    stateService.mcaaAuthDetails$ = of({
      mcaaToken: 'test-token',
      mcaaLinkDate: undefined,
      mcaaTokenExpired: true
    });

    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-2', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const mcaaExpiredWarning: DxiItemTestDoubleComponent = fixture.debugElement
      .query(By.css('#mcaaExpiredWarning'))
      .injector.get(DxiItemTestDoubleComponent);
    expect(mcaaExpiredWarning.visible).toBe(true);
  });

  it('should not disable labor option when labor units are not MCAA labor and MCAA token has expired', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureMCAALabor$ = of(true);
    stateService.mcaaAuthDetails$ = of({
      mcaaToken: 'test-token',
      mcaaLinkDate: undefined,
      mcaaTokenExpired: true
    });

    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-1', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const emits = [];
    component.disableLabor$.subscribe(v => emits.push(v));
    expect(emits[0]).toEqual(false);
  });

  it('should not display labor disabled label when labor units are not MCAA labor and MCAA token has expired', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureMCAALabor$ = of(true);
    stateService.mcaaAuthDetails$ = of({
      mcaaToken: 'test-token',
      mcaaLinkDate: undefined,
      mcaaTokenExpired: true
    });

    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-1', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const mcaaExpiredWarning: DxiItemTestDoubleComponent = fixture.debugElement
      .query(By.css('#mcaaExpiredWarning'))
      .injector.get(DxiItemTestDoubleComponent);
    expect(mcaaExpiredWarning.visible).toBe(false);
  });

  it('should not disable labor option when labor units are MCAA labor and MCAA token has not expired', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureMCAALabor$ = of(true);
    stateService.mcaaAuthDetails$ = of({
      mcaaToken: 'test-token',
      mcaaLinkDate: undefined,
      mcaaTokenExpired: false
    });

    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-2', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const emits = [];
    component.disableLabor$.subscribe(v => emits.push(v));
    expect(emits[0]).toEqual(false);
  });

  it('should not display labor disabled label when labor units are MCAA labor and MCAA token has not expired', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureMCAALabor$ = of(true);
    stateService.mcaaAuthDetails$ = of({
      mcaaToken: 'test-token',
      mcaaLinkDate: undefined,
      mcaaTokenExpired: false
    });

    const facadeStub = TestBed.inject(EstimatesFacade);
    facadeStub.allEstimates$ = of(<any>[
      { id: 'est-id-1', laborUnits: LaborUnits.TrimbleLabor },
      { id: 'est-id-2', laborUnits: LaborUnits.MCAALabor }
    ]);

    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    component.model = <any>{ originalId: 'est-id-2', laborColumn: true };
    fixture.detectChanges();

    component.ngOnInit();
    const mcaaExpiredWarning: DxiItemTestDoubleComponent = fixture.debugElement
      .query(By.css('#mcaaExpiredWarning'))
      .injector.get(DxiItemTestDoubleComponent);
    expect(mcaaExpiredWarning.visible).toBe(false);
  });

  it('should not display Labour Units checkbox for EU license', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);

    const fixture = TestBed.createComponent(DupestimateComponent);
    fixture.detectChanges();

    const fieldLabourColumn = fixture.debugElement
      .queryAll(By.directive(DxiItemTestDoubleComponent))
      .map(c => c.injector.get(DxiItemTestDoubleComponent))
      .find(c => c.dataField === 'laborColumn');

    expect(fieldLabourColumn.visible).toBeFalsy();
  });

  it('should display Labour Units checkbox for non EU license', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(false);

    const fixture = TestBed.createComponent(DupestimateComponent);
    fixture.detectChanges();

    const fieldLabourColumn = fixture.debugElement
      .queryAll(By.directive(DxiItemTestDoubleComponent))
      .map(c => c.injector.get(DxiItemTestDoubleComponent))
      .find(c => c.dataField === 'laborColumn');

    expect(fieldLabourColumn.visible).toBeTruthy();
  });

  describe('without schedule items feature flag', () => {
    it('should not display Labour Units checkbox for EU license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      stateService.featureFlagData$ = of(<any>{ TruEst_Schedule_Items: false });

      const fixture = TestBed.createComponent(DupestimateComponent);
      fixture.detectChanges();

      const fieldLabourColumn = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'laborColumn');

      expect(fieldLabourColumn.visible).toBeFalsy();
    });

    it('should display Labour Units checkbox for non EU license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);
      stateService.featureFlagData$ = of(<any>{ TruEst_Schedule_Items: false });

      const fixture = TestBed.createComponent(DupestimateComponent);
      fixture.detectChanges();

      const fieldLabourColumn = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'laborColumn');

      expect(fieldLabourColumn.visible).toBeTruthy();
    });
  });

  describe('Systems option on duplicate estimate', () => {
    it('should display Systems option when hideSystems is false', () => {
      component.hideSystems = false;

      const fixture = TestBed.createComponent(DupestimateComponent);
      fixture.detectChanges();

      const fieldSystemsColumn = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'systems');

      expect(fieldSystemsColumn.visible).toBeTruthy();
    });

    it('should not display Systems option when hideSystems is true', () => {
      component.hideSystems = true;
      fixture.detectChanges();

      const fieldSystemsColumn = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'systems');

      expect(fieldSystemsColumn.visible).toBeFalsy();
      expect(fieldSystemsColumn.editorOptions === 'value').toBeFalsy();
    });

    it('should set Systems to false in DuplicateEstimateviewModel when the form is submitted if hideSystems is true', () => {
      component.hideSystems = true;
      component.model = new DuplicateEstimateViewModel('a', 'user', 'en');
      component.duplicateForm = <any>{
        instance: {
          resetValues() { },
          validate() {
            return { isValid: true };
          }
        }
      };
      component.onFormSubmit({ preventDefault() { } });
      fixture.detectChanges();
      expect(component.model.systems).toEqual(false);
    });
  });

  describe('checkHideSystems()', () => {
    using
      .cases(
        ['UK', 1,'Mechanical', true],
        ['UK', 2,'Mechanical', true],
        ['CH', 1,'Mechanical', true],
        ['CH', 2,'Mechanical', true],
        ['CA', 1,'Electrical', true],
        ['CA', 2,'Electrical', true],
        ['US', 1,'Electrical', true],
        ['US', 2,'Electrical', true],
        ['UK', 1,'Electrical', true],
        ['UK', 2,'Electrical', true],
        ['CH', 1,'Electrical', true],
        ['US', 1,'Mechanical', false],
        ['US', 2,'Mechanical', true],
        ['CA', 1,'Mechanical', false],
        ['CA', 2,'Mechanical', true],
      )
     .fit('checkHideSystem should return false if original estimate is NA mechanical and not a V2, otherwise system is hidden',
     (region: Region, version: number, industry: DiscriminatorIndustry, result: boolean) => {
       const estimate = TestBed.inject(DupestimateComponent)

       const mockEstimate = 
      component.originalEstimate = <any> {version: version};
      component.originalEstimate = <any>{region: region};
      component.originalEstimate = <any>{industry: industry};

      spyOnProperty(estimate,'originalEstimate').and.returnValue(of(mockEstimate));

      const emits = [];
      component.checkHideSystems()
      expect(emits[0]).toEqual(result);
     });
      

      // .it(
      //   'checkHideSystems() should return the result based on provided region, industry and TruEst_Hide_Systems flag',
      //   (region: Region, industry: DiscriminatorIndustry, hideSystems: boolean, result: boolean,) => {
      //     const stateService: StateService = TestBed.inject(StateService);
      //     const estimateFacade = TestBed.inject(EstimatesFacade);
      //     estimateFacade.selectedEstimate$ = of(<any> {version:1});

      //     stateService.featureFlagData$ = of(<any>{ TruEst_Hide_Systems: hideSystems });
      //     stateService.region$ = of(region);  
      //     component.originalEstimate = <any>{industry: industry}; 
           
      //     const emits = [];
      //     component.checkHideSystems().subscribe((res: boolean) => emits.push(res));

      //     expect(emits[0]).toEqual(result);
      //   }
      // );

      // fit('checkHideSystems should check if estimate is a V2 NA mechanical',() => {
      //   (region: Region, result:boolean) =>{

      //   const stateService:StateService = TestBed.inject(StateService);

      //   stateService.region$ = of(region,'US','CA');
      //   component.originalEstimate =<any> {industry:DiscriminatorIndustry.Mechanical}
       
      //   const estimateFacade:EstimatesFacade = TestBed.inject(EstimatesFacade);
      //   estimateFacade.selectedEstimate$ = of(<any> {version:2});

      //   const emits = [];
      //     component.checkHideSystems(),((res: boolean) => emits.push(res));

      //     expect(emits[0]).toEqual(result);
      //   }
      // });
      
  });
});
