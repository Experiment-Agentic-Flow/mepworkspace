import { HttpClientTestingModule } from '@angular/common/http/testing';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NewestimateComponent } from './newestimate.component';
import { RouterTestingModule } from '@angular/router/testing';
import { of, EMPTY } from 'rxjs';
import { UiCommonModule } from '@hcworkspace/ui-common';
import {
  DevextremeTestDoublesModule,
  DxiItemTestDoubleComponent,
} from '@hcworkspace/devextreme-test-doubles';
import { hot, cold } from 'jasmine-marbles';
import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DateutilsService, Currency } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry, LocalesRecord, Region, ContentLanguage, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  draft,
  EstimateViewModel,
  LaborUnits,
  MeasurementSystem
} from '@hcworkspace/hcui/estimates/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { By } from '@angular/platform-browser';
import { StateService } from '../../application-services/state.service';
import { using } from 'jasmine-test-cases';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';

describe('NewestimateComponent', () => {
  let component: NewestimateComponent;
  let fixture: ComponentFixture<NewestimateComponent>;
  beforeEach(waitForAsync(() => {
    const estimateFacadeStub = {
      allEstimates$: of([]),
      loaded$: of(),
      createEstimate: () => { },
      editEstimate: () => { },
      get estimateCreatePopupVisibleStatus$() {
        return of(false);
      },
      get estimateEditPopupVisibleStatus$() {
        return of(false);
      }
    };

    const stateServiceStub = {
      featureMCAALabor$: EMPTY,
      isUkLicense$: EMPTY,
      isCHLicense$: EMPTY,
      get featureScheduleItems$() { return EMPTY },
      featureFlagData$: EMPTY,
      mcaaAuthDetails$: of({}),
      companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
      estimateWbsReferenceTrees$: EMPTY,
      selectedProjectId$: of("123456")
    };

    const logsFacade: LogsFacade = <any>{
      saveLog() { }
    };

    const dateUtilsServiceStub = {
      compareDate: () => 0,
      addDays: () => 0
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        DevextremeTestDoublesModule,
        HttpClientTestingModule,
        UiCommonModule,
        TranslocoTestingModule
      ],
      declarations: [NewestimateComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DateutilsService, useFactory: () => dateUtilsServiceStub },
        { provide: LogsFacade, useValue: logsFacade }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set selectedProjectId to the one in the estimateStateService', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    
    expect(component.selectedProjectId).toBe("123456");
  });

  it('should validate CallBack EstimateId Not Taken', waitForAsync(() => {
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
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };

    const allEstimates = [est];
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.alive = true;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const callbackResult = component.validateCallBackEstimateIdNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(callbackResult).toBeTruthy();
  }));

  it('should return false if CallBack EstimateId is Not Taken', waitForAsync(() => {

    const estimate: Estimate = {
      id: 'abc',
      name: 'string',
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
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };

    const allEstimates = [estimate];

    component.estimateViewModel = { ...estimate };
    component.estimateViewModel.id = 'abcd';
    component.estimates = allEstimates;
    component.alive = true;

    const callbackResult = component.validateCallBackEstimateIdNotTaken({ isValid: true, value: 'id1' });
    fixture.detectChanges();
    expect(callbackResult).toBe(false);
  }));

  it('should validate CallBack Estimate name Not Taken', waitForAsync(() => {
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
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };

    const allEstimates = [est];
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.alive = true;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const callbackResult = component.validateCallBackEstimateNameNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(callbackResult).toBeTruthy();
  }));

  it('should return false if CallBack Estimate Name is Not Taken', waitForAsync(() => {

    const estimate: Estimate = {
      id: 'abc',
      name: 'estimate1',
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
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };

    const allEstimates = [estimate];

    component.estimateViewModel = { ...estimate };
    component.estimateViewModel.id = 'abcd';
    component.estimates = allEstimates;
    component.alive = true;

    const callbackResult = component.validateCallBackEstimateNameNotTaken({ isValid: true, value: 'estimate1' });
    fixture.detectChanges();
    expect(callbackResult).toBe(false);
  }));

  it('should validate CallBack Estimate date is in range when adding a newestimate', waitForAsync(() => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;

    const mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    const minDate = mindate;
    const est: Estimate = {
      id: null,
      name: 'def',
      isDeleted: false,
      projectId: '',
      estimateid: 'string', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: minDate,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };
    const allEstimates = [est];

    fixture.detectChanges();

    component.alive = true;
    component.estimateViewModel = est;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const callbackResult = component.validateCallBackDateRangeValid({ isValid: true, value: component.estimateViewModel.dueDate });
    fixture.detectChanges();
    expect(callbackResult).toBeTruthy();
  }));

  it('should validate CallBack Estimate date is in range when editing an estimate', waitForAsync(() => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;

    const mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    const minDate = mindate; // today!
    const est: Estimate = {
      id: 'abc',
      name: 'def',
      isDeleted: false,
      projectId: '',
      estimateid: 'string', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: minDate,
      createdDate: minDate,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };

    const allEstimates = [est];

    fixture.detectChanges();

    component.alive = true;
    component.estimateViewModel = est;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const dateUiltsStub: any = TestBed.inject(DateutilsService);
    const dateUtilsSpy = spyOn(dateUiltsStub, 'compareDate').and.callFake(() => { });

    const callbackResult = component.validateCallBackDateRangeValid({ isValid: true, value: component.estimateViewModel.dueDate });
    fixture.detectChanges();
    expect(dateUtilsSpy).toHaveBeenCalled();
    expect(callbackResult).toBeTruthy();
  }));

  it('should validate CallBack Estimate date is outside range when editing or creating a new estimate', waitForAsync(() => {
    const mindate = new Date();
    mindate.setHours(0, 0, 0, 0); // last midnight

    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;

    const _24HoursInMilliseconds = 86400000;
    const maxdate = new Date(mindate.getTime() + 365 * _24HoursInMilliseconds);

    const est: Estimate = {
      id: 'abc',
      name: 'def',
      isDeleted: false,
      projectId: '',
      estimateid: 'string', // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: maxdate,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: false,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: draft,
      contentLanguage: 'en'
    };

    const allEstimates = [est];
    fixture.detectChanges();

    component.alive = true;
    component.estimateViewModel = est;
    const facadeStub: any = TestBed.inject(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const dateUiltsStub: any = TestBed.inject(DateutilsService);
    const dateUtilsSpy = spyOn(dateUiltsStub, 'compareDate').and.callFake(() => { });
    const args = { isValid: true, value: maxdate };
    const callbackResult = component.validateCallBackDateRangeValid(args);

    fixture.detectChanges();
    expect(dateUtilsSpy).toHaveBeenCalled();
    expect(callbackResult).toBeTruthy();
  }));

  it('should pass content language validation when French is selected', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const fakeEvent = { value: "fr-CH" };

    const callbackResult = component.validateCallBackContentLanguageSet(fakeEvent);

    expect(callbackResult).toEqual(true);
  });

  it('should pass content language validation when German is selected', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const fakeEvent = { value: "de-CH" };

    const callbackResult = component.validateCallBackContentLanguageSet(fakeEvent);

    expect(callbackResult).toEqual(true);
  });

  it('should fail content language validation when English is selected', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const fakeEvent = { value: "en" };

    const callbackResult = component.validateCallBackContentLanguageSet(fakeEvent);

    expect(callbackResult).toEqual(false);
  });


  it('should fail content language validation with invalid selection', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const fakeEvent = { value: null };

    const callbackResult = component.validateCallBackContentLanguageSet(fakeEvent);

    expect(callbackResult).toEqual(false);
  });

  it('should Create and Edit estimate on Form Submit', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.name = ' extraSpacesName   ';
    component.estimateViewModel.estimateid = ' extraSpacesEstimateid   ';
    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    const estimateFacadeStub = TestBed.inject(EstimatesFacade);
    const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

    const logsFacadeStub = TestBed.inject(LogsFacade);
    logsFacadeStub.saveLog = () => { };

    const translocoService = TestBed.inject(TranslocoService);
    const translocoSpy = spyOn(translocoService, 'translate');

    component.onFormSubmit({ preventDefault: function () { } });

    expect(newEstimateSpy).toHaveBeenCalled();
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.name = ' extraSpacesName   ';
    component.estimateViewModel.estimateid = ' extraSpacesEstimateid   ';

    component.estimateViewModel.id = '124';

    const createEditEstimateSpy = spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();
    component.onFormSubmit({ preventDefault: function () { } });

    expect(component.estimateViewModel.name).toEqual('extraSpacesName');
    expect(component.estimateViewModel.estimateid).toEqual('extraSpacesEstimateid');
    expect(createEditEstimateSpy).toHaveBeenCalled();
    expect(translocoSpy).toHaveBeenCalledWith('estimates.estimateUpdated');
    expect(translocoSpy).toHaveBeenCalledWith('estimates.estimateCreated');
  });

  it('should set GBP Currency and UK Labour Units when UK Feature Flag is set on Form Submit', () => {
    const stateServiceStub: StateService = TestBed.inject(StateService);
    stateServiceStub.isUkLicense$ = of(true);

    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        },
        itemOption() { }
      }
    };

    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.name = 'testName';
    component.estimateViewModel.estimateid = 'testId';
    component.onFormSubmit({ preventDefault: function () { } });

    expect(component.estimateViewModel.currency).toEqual(Currency.GBP.toString());
    expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.UKLabour);
  });

  it('should set USD Currency when UK Feature Flag is not set on Form Submit', () => {
    const stateServiceStub: StateService = TestBed.inject(StateService);
    stateServiceStub.isUkLicense$ = of(false);

    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.name = 'testName';
    component.estimateViewModel.estimateid = 'testEstimateId';
    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    component.onFormSubmit({ preventDefault: function () { } });

    expect(component.estimateViewModel.currency).toEqual(Currency.USD.toString());
    expect(component.estimateViewModel.laborUnits).not.toEqual(LaborUnits.UKLabour);
  });

  it('should set Industry when creating component', () => {
    const expected = 'Healthcare';
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.companySettings$ = cold('a', { a: { region: 'CA', industry: expected } });
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(stateServiceStub.companySettings$).toBeObservable(hot('a', { a: { region: 'CA', industry: expected } }));
    expect(component.industry).toEqual(expected);
  });

  it('should set Industry on Form Submit', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        },
        itemOption() { }
      }
    };

    component.industry = DiscriminatorIndustry.Mechanical;
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.industry = DiscriminatorIndustry.Electrical;
    component.onFormSubmit({ preventDefault: function () { } });

    expect(component.estimateViewModel.industry).toEqual(DiscriminatorIndustry.Mechanical);
  });

  it('should set Region on Form Submit', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        },
        itemOption() { }
      }
    };

    component.estimateViewModel = new EstimateViewModel('smokey');
    component.onFormSubmit({ preventDefault: function () { } });

    expect(component.estimateViewModel.region).toEqual('US');
  });

  describe('setEstimateBasedOnRegion', () => {
    it('should not set the measurement system to the region default on existing estimates', () => {
      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateForm = <any>{
        instance: {
          resetValues() { },
          validate() {
            return { isValid: true };
          },
          itemOption() { }
        }
      };
      component.region = 'US';
      component.isExistingEstimate = true;
      component.estimateViewModel = new EstimateViewModel('smokey');
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.setEstimateBasedOnRegion();

      expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale);
    });
  });

  it('should set the default measurement unit based on US region', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        },
        itemOption() { }
      }
    };

    component.region = 'US';
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.measurementSystem = component.getMeasurementSystemFromRegion(component.region);

    fixture.detectChanges();
    expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.UsScale.toString());
  });

  it('should set the default measurement unit based on UK region', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        },
        itemOption() { }
      }
    };

    component.region = 'UK';
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.measurementSystem = component.getMeasurementSystemFromRegion(component.region);

    fixture.detectChanges();
    expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale.toString());
  });

  it('should set the default measurement unit based on CH region', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    component.estimateForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        },
        itemOption() { }
      }
    };

    component.region = 'CH';
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.measurementSystem = component.getMeasurementSystemFromRegion(component.region);
    fixture.detectChanges();
    expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale.toString());
  });

  it('should display the correct Save/Create button label when editing/creating an estimate', () => {
    const translocoService = TestBed.inject(TranslocoService) as TranslocoService;
    spyOn(translocoService, 'translateObject')
      .withArgs('estimates')
      .and.returnValue(<any>{ createEstimateButton: 'Create estimate', saveEstimateButton: 'Save estimate' });
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.estimateViewModel = new EstimateViewModel('test-user');
    component.estimateViewModel.name = 'testName';
    component.estimateViewModel.estimateid = 'testId';
    component.ngOnInit();
    expect(component.buttonText).toEqual('Create estimate');

    component.estimateViewModel.id = '123';
    component.ngOnInit();
    expect(component.buttonText).toEqual('Save estimate');
  });

  describe('MCAA Labor Units', () => {
    describe('MCAA feature flag enabled', () => {
      it('should show MCAA Labor Units as an option if the user has a valid MCAA token which has not expired', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'ABCDE',
          mcaaLinkDate: new Date('01/01/2019'),
          mcaaTokenExpired: false,
          invalidMcaaToken: false
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).toContain('MCAA Labor');
      });

      it('should NOT show MCAA Labor Units as an option if the user has never entered an MCAA token and the estimate is a new estimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).not.toContain('MCAA Labor');
      });

      describe('Existing estimate', () => {
        it('should NOT show MCAA Labor Units as an option where estimateviewmodel.mcaaLaborChosen is set to false and the user doesnt have a valid mcaa labor token', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = false;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).not.toContain('MCAA Labor');
        });

        it('should NOT show MCAA Labor Units as an option where estimateviewmodel.mcaaLaborChosen is set to undefined and the user doesnt have a valid mcaa labor token', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = undefined;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).not.toContain('MCAA Labor');
        });

        it('should show MCAA Labor Units as an option where estimateviewmodel.mcaaLaborChosen is set to true', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = true;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).toContain('MCAA Labor');
        });

        it('should show MCAA Labor Units as an option where estimateviewmodel.laborUnits == MCAALabor', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).toContain('MCAA Labor');
        });

        it('should show MCAA Labor Units as an option where user has an invalid mcaa token and expired is false and mcaaLaborChosen is false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: 'INVALID',
            mcaaLinkDate: undefined,
            mcaaTokenExpired: false
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = false;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).toContain('MCAA Labor');
        });

        it('should not show MCAA Labor Units as an option where the user has an invalid mcaa token and expired is true and mcaaLaborChosen is false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: 'INVALID',
            mcaaLinkDate: undefined,
            mcaaTokenExpired: true
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = false;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).not.toContain('MCAA Labor');
        });
      });

      it('should NOT show MCAA Labor Units as an option if the user has an MCAA token which has expired and the estimate is a new estimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testId';
        fixture.detectChanges();

        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).not.toContain('MCAA Labor');
      });

      it('should show MCAA Labor Units as an option which is disabled if the user has an MCAA token which has expired and the estimate is a new estimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'ABCDE',
          mcaaLinkDate: new Date('01/01/2019'),
          mcaaTokenExpired: true
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        component.isExistingEstimate = false;
        fixture.detectChanges();

        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).not.toContain('MCAA Labor');
        expect(emits[0]).toContain({ text: 'MCAA Labor', disabled: true });
      });

      it('should show a warning on a new estimate if MCAA Labor token has expired', async () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'ABCDE',
          mcaaLinkDate: new Date('01/01/2019'),
          mcaaTokenExpired: true
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const mcaaExpiredWarning: DxiItemTestDoubleComponent = component.mcaaExpiredWarning;
        expect(mcaaExpiredWarning.visible).toBe(true);
      });

      it('should NOT show a warning on an existing estimate if MCAA Labor token has expired', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'ABCDE',
          mcaaLinkDate: new Date('01/01/2019'),
          mcaaTokenExpired: true
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        component.isExistingEstimate = true;
        component.estimateViewModel = new EstimateViewModel('test');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testId';
        component.estimateViewModel.id = 'estimate-id';
        fixture.detectChanges();

        const mcaaExpiredWarning: DxiItemTestDoubleComponent = component.mcaaExpiredWarning;
        expect(mcaaExpiredWarning.visible).toBe(false);
      });

      it('ngOnInit - should set the default Labor units to MCAA Labor on a new estimate (no estimate ID)', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'ABCDE',
          mcaaLinkDate: new Date(),
          mcaaTokenExpired: false
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        component.estimateViewModel = new EstimateViewModel('test');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testId';
        component.ngOnInit();
        expect(component.estimateViewModel.laborUnits).toEqual('MCAA Labor');
      });

      it('ngOnInit - should not update the Labor units to MCAA Labor on an existing estimate (with estimate ID)', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(true);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'ABCDE',
          mcaaLinkDate: new Date(),
          mcaaTokenExpired: false
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        component.estimateViewModel = new EstimateViewModel('test');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testId';
        component.estimateViewModel.id = 'TEST-ID';
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;

        component.ngOnInit();
        expect(component.estimateViewModel.laborUnits).toEqual('Trimble Labor');
      });
    });
    describe('MCAA feature flag disabled', () => {
      describe('Existing estimate', () => {
        it('should show MCAA Labor Units as an option where estimateviewmodel.mcaaLaborChosen is set to true', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(false);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = true;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).toContain('MCAA Labor');
        });

        it('should show MCAA Labor Units as an option where estimateviewmodel.laborUnits == MCAALabor', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(false);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).toContain('MCAA Labor');
        });

        it('should NOT show MCAA Labor Units as an option where estimateviewmodel.laborUnits == Trimble Labor and mcaaLaborChosen is false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(false);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
          component.estimateViewModel.mcaaLaborChosen = false;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).not.toContain('MCAA Labor');
        });

        it('should NOT show MCAA Labor Units as an option where user has an invalid mcaa token and expired is false and mcaaLaborChosen is false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(false);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: 'INVALID',
            mcaaLinkDate: undefined,
            mcaaTokenExpired: false
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = false;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).not.toContain('MCAA Labor');
        });

        it('should not show MCAA Labor Units as an option where the user has an invalid mcaa token and expired is true and mcaaLaborChosen is false', () => {
          const stateServiceStub: StateService = TestBed.inject(StateService);
          stateServiceStub.featureMCAALabor$ = of(true);
          stateServiceStub.mcaaAuthDetails$ = of({
            mcaaToken: 'INVALID',
            mcaaLinkDate: undefined,
            mcaaTokenExpired: true
          });

          const fixture = TestBed.createComponent(NewestimateComponent);
          const component = fixture.componentInstance;
          component.estimateViewModel = new EstimateViewModel('smokey');
          component.estimateViewModel.name = 'testName';
          component.estimateViewModel.estimateid = 'testId';
          component.estimateViewModel.id = 'EXISTING';
          component.estimateViewModel.mcaaLaborChosen = false;
          fixture.detectChanges();

          const emits = [];
          component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
          expect(emits[0]).not.toContain('MCAA Labor');
        });
      });

      it('should not show the MCAA Labor Units option if it is a new estimate', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(false);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).not.toContain('MCAA Labor');
      });

      it('should show MCAA Labor Units as an option if the estimate is an existing estimate with the MCAA labor already selected', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(false);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateViewModel = new EstimateViewModel('test-user');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.id = 'testid';
        component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
        component.isExistingEstimate = true;
        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).toContain('MCAA Labor');
      });

      it('should NOT show MCAA Labor Units as an option if the estimate is an existing estimate without the MCAA labor already selected', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(false);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: undefined,
          mcaaLinkDate: undefined,
          mcaaTokenExpired: undefined
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateViewModel = new EstimateViewModel('test-user');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.id = 'testid';
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
        component.isExistingEstimate = true;
        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).not.toContain('MCAA Labor');
      });

      it('should NOT show MCAA Labor Units as an option if the estimate is an existing estimate with a valid token and not expired', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureMCAALabor$ = of(false);
        stateServiceStub.mcaaAuthDetails$ = of({
          mcaaToken: 'VALID',
          mcaaLinkDate: undefined,
          mcaaTokenExpired: false
        });

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateViewModel = new EstimateViewModel('test-user');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.id = 'testid';
        component.estimateViewModel.laborUnits = LaborUnits.TrimbleLabor;
        component.isExistingEstimate = true;
        const emits = [];
        component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
        expect(emits[0]).not.toContain('MCAA Labor');
      });
    });

    describe('onSubmit', () => {
      it('should create estimate on Form Submit', () => {
        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.workBreakdownTreeList = <any>[{
          id: 'treeId',
          name: 'WorkBreakdown',
          color: 'red'
        }];
        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            }
          }
        };

        const estimateFacadeStub = TestBed.inject(EstimatesFacade);
        const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

        const logsFacadeStub = TestBed.inject(LogsFacade);
        logsFacadeStub.saveLog = () => { };

        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureFlagData$ = of(<any>{TruEst_Schedule_Items: false});

        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.status).toEqual('Draft');
        expect(newEstimateSpy).toHaveBeenCalled();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.id = '124';

        const editstimateSpy = spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();
        component.onFormSubmit({ preventDefault: function () { } });

        expect(editstimateSpy).toHaveBeenCalledWith(component.estimateViewModel, false, false);
      });

      it('should set GBP Currency and Metric Scale when UK Feature Flag is set on Form Submit', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(true);

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            },
            itemOption() { }
          }
        };

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

        component.region = 'UK';
        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.currency).toEqual(Currency.GBP.toString());
        expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale.toString());
      });

      it('should set USD Currency when UK Feature Flag is not set on Form Submit', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(false);

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            }
          }
        };

        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.currency).toEqual(Currency.USD.toString());
      });

      it('should set Status on Form Submit when a new estimate is created', () => {
        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            },
            itemOption() { }
          }
        };
        const estimateFacadeStub = TestBed.inject(EstimatesFacade);
        const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

        const logsFacadeStub = TestBed.inject(LogsFacade);
        const logSpy = spyOn(logsFacadeStub, 'saveLog').and.callThrough();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.status).toEqual('Draft');
        expect(newEstimateSpy).toHaveBeenCalled();
        expect(logSpy).toHaveBeenCalled();
      });

      it('should not set the projectId on an existing estimate', () => {
        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            },
            itemOption() { }
          }
        };

        const estimateFacadeStub = TestBed.inject(EstimatesFacade);
        spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();

        const logsFacadeStub = TestBed.inject(LogsFacade);
        spyOn(logsFacadeStub, 'saveLog').and.callThrough();

        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.featureFlagData$ = of(<any>{TruEst_Schedule_Items: false});
        
        component.selectedProjectId = "new id";
        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.id = '124';
        component.estimateViewModel.projectId = "already set";
       
        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.projectId).toBe("already set");
      });

      it('should set the projectId when a new estimate is created and the selectedProjectId is truthy', () => {
        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            },
            itemOption() { }
          }
        };
        const estimateFacadeStub = TestBed.inject(EstimatesFacade);
        spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

        const logsFacadeStub = TestBed.inject(LogsFacade);
        spyOn(logsFacadeStub, 'saveLog').and.callThrough();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.selectedProjectId = "456789";
        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.projectId).toEqual('456789');
      });

      it('should not set the projectId when a new estimate is created and the selectedProjectId is falsy', () => {
        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            },
            itemOption() { }
          }
        };
        const estimateFacadeStub = TestBed.inject(EstimatesFacade);
        spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

        const logsFacadeStub = TestBed.inject(LogsFacade);
        spyOn(logsFacadeStub, 'saveLog').and.callThrough();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.projectId = "test"
        component.selectedProjectId = "";
        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.projectId).toEqual('test');
      });

      it('should set estimateViewModel.mcaaLaborChosen to true if the user has set the current Labor Unit to MCAA Labor', () => {
        const stateServiceStub: StateService = TestBed.inject(StateService);
        stateServiceStub.isUkLicense$ = of(false);

        const fixture = TestBed.createComponent(NewestimateComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateViewModel = new EstimateViewModel('smokey');
        component.estimateViewModel.name = 'testName';
        component.estimateViewModel.estimateid = 'testEstimateId';
        component.estimateViewModel.laborUnits = LaborUnits.MCAALabor;
        component.estimateForm = <any>{
          instance: {
            resetValues() { },
            validate() {
              return { isValid: true };
            }
          }
        };

        component.onFormSubmit({ preventDefault: function () { } });

        expect(component.estimateViewModel.mcaaLaborChosen).toEqual(true);
      });

      describe('Estimate Versioning For New Features', ()=>{

        using.cases(
          ['UK', 'Electrical', true, true, 2],
          ['UK', 'Electrical', true, false, 2],
          ['UK', 'Electrical', false, true, undefined],
          ['UK', 'Electrical', false, false, undefined],
          ['UK', 'Mechanical', true, true, 2],
          ['UK', 'Mechanical', true, false, 2],
          ['UK', 'Mechanical', false, true, undefined],
          ['UK', 'Mechanical', false, false, undefined],
          ['CH', 'Electrical', true, true, 2],
          ['CH', 'Electrical', true, false, 2],
          ['CH', 'Electrical', false, true, undefined],
          ['CH', 'Electrical', false, false, undefined],
          ['CH', 'Mechanical', true, true, 2],
          ['CH', 'Mechanical', true, false, 2],
          ['CH', 'Mechanical', false, true, undefined],
          ['CH', 'Mechanical', false, false, undefined],
          ['US', 'Electrical', true, true, 2],
          ['US', 'Electrical', true, false, 2],
          ['US', 'Electrical', false, true, undefined],
          ['US', 'Electrical', false, false, undefined],
          ['US', 'Mechanical', true, true, 2],
          ['US', 'Mechanical', true, false, undefined],
          ['US', 'Mechanical', false, true, 2],
          ['US', 'Mechanical', false, false, undefined],
          ['CA', 'Electrical', true, true, 2],
          ['CA', 'Electrical', true, false, 2],
          ['CA', 'Electrical', false, true, undefined],
          ['CA', 'Electrical', false, false, undefined],
          ['CA', 'Mechanical', true, true, 2],
          ['CA', 'Mechanical', true, false, undefined],
          ['CA', 'Mechanical', false, true, 2],
          ['CA', 'Mechanical', false, false, undefined]
        )
        .it('should create a V2 estimate if user is NA Mechanical with TruEst_Dev_NewTakeoffNAMech flag, or user is not NA Mechanical with TruEst_NewTakeoff flag',
          (region: Region, industry: string, featureNewTakeoff: boolean, featureNewTakeoffNAMech: boolean, result: number)=>{

            const stateServiceStub: StateService = TestBed.inject(StateService);
            stateServiceStub.featureFlagData$ = of(<any>{
              TruEst_NewTakeoff: featureNewTakeoff,
              TruEst_Dev_NewTakeoffNAMech: featureNewTakeoffNAMech,
              TruEst_Schedule_Items: false
            });
            stateServiceStub.companySettings$ = of(<any>{ region: region, industry: industry });

            const estimateFacadeStub = TestBed.inject(EstimatesFacade);
            const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

            const fixture = TestBed.createComponent(NewestimateComponent);
            const component = fixture.componentInstance;
            fixture.detectChanges();

            component.estimateForm = <any>{
              instance: {
                resetValues() { },
                validate() {
                  return { isValid: true };
                },
                itemOption() { }
              }
            };

            component.estimateViewModel = new EstimateViewModel('TK-421');
            component.onFormSubmit({ preventDefault: function () { } });

            if (component.estimateViewModel.version !== result) {
              const err = `Estimate version '${component.estimateViewModel.version}' does not match expected value '${result}' when region is '${region}' industry is '${industry}' featureNewTakeoffNAMech is '${featureNewTakeoffNAMech}' and featureNewTakeoff is '${featureNewTakeoff}'`;
              fail(err);
            }
            expect(newEstimateSpy).toHaveBeenCalled();
        });

      });
    });
  });

  describe('UK Labour units', () => {
    it('should set "UK Labour" and "Metric scale" when UK Feature Flag is set on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'UK';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(LaborUnits.UKLabour).toEqual(component.estimateViewModel.laborUnits);
      expect(MeasurementSystem.MetricScale).toEqual(component.estimateViewModel.measurementSystem);
    });

    it('should not show the "UK Labour" as an option when UK feature flag is disabled', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
      expect(emits).not.toContain(LaborUnits.UKLabour);
    });

    it('should not show Labour Units and Measurement Units option for UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);

      const fixture = TestBed.createComponent(NewestimateComponent);
      fixture.detectChanges();

      const fieldLabourUnits = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'laborUnits');

      expect(fieldLabourUnits.visible).toBeFalsy();

      const fieldMeasurementSystem = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'measurementSystem');

      expect(fieldMeasurementSystem.visible).toBeFalsy();
    });

    it('should show Labour Units and Measurement Units option for US license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(false);

      const fixture = TestBed.createComponent(NewestimateComponent);
      fixture.detectChanges();

      const fieldLabourUnits = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'laborUnits');

      expect(fieldLabourUnits.visible).toBeTruthy();

      const fieldMeasurementSystem = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'measurementSystem');

      expect(fieldMeasurementSystem.visible).toBeTruthy();
    });

    it('should NOT show a MCAA warning if the user has UK license and MCAA Labor token is expired', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.isUkLicense$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of(<any>{
        mcaaTokenExpired: true
      });

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.estimateForm = <any>{
        instance: {
          itemOption: jasmine.createSpy('itemOption')
        }
      };
      fixture.detectChanges();

      const emits = [];
      component.showDisabledMcaaLabor$.subscribe(showMcaaLabor => emits.push(showMcaaLabor));
      expect(emits[0]).toBeFalsy();
    });

    it('should show a MCAA warning if MCAA Labor token is expired and the user does not have a UK license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.mcaaAuthDetails$ = of(<any>{
        mcaaTokenExpired: true
      });

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.estimateForm = <any>{
        instance: {
          itemOption: jasmine.createSpy('itemOption')
        }
      };
      fixture.detectChanges();

      const emits = [];
      component.showDisabledMcaaLabor$.subscribe(showMcaaLabor => emits.push(showMcaaLabor));
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('CH Estimate default properties', () => {
    it('should set CHF Currency, MetricScale and CH Labour when CH Feature Flag is set on Form Submit', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(true);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'CH';
      component.estimateViewModel = new EstimateViewModel('swissUser');
      component.estimateViewModel.name = 'swissEstimate';
      component.estimateViewModel.estimateid = 'testEstimateId';
      fixture.detectChanges();

      component.estimateForm = <any>{
        instance: {
          itemOption() { },
          resetValues() { },
          validate() {
            return { isValid: true };
          }
        }
      };

      component.onFormSubmit({ preventDefault: function () { } });

      expect(component.estimateViewModel.currency).toEqual(Currency.CHF);
      expect(component.estimateViewModel.measurementSystem).toEqual(MeasurementSystem.MetricScale);
      expect(component.estimateViewModel.laborUnits).toEqual(LaborUnits.CHLabour);
    });

    it('should not show Labour Units and Measurement Units option for CH license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isUkLicense$ = of(false);
      stateServiceStub.isCHLicense$ = of(true);

      const fixture = TestBed.createComponent(NewestimateComponent);
      fixture.detectChanges();

      const fieldLabourUnits = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'laborUnits');

      expect(fieldLabourUnits.visible).toBeFalsy();

      const fieldMeasurementSystem = fixture.debugElement
        .queryAll(By.directive(DxiItemTestDoubleComponent))
        .map(c => c.injector.get(DxiItemTestDoubleComponent))
        .find(c => c.dataField === 'measurementSystem');

      expect(fieldMeasurementSystem.visible).toBeFalsy();
    });

    it('should set "CH Labour" and "Metric scale" when CH Feature Flag is set on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(true);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'CH';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(LaborUnits.CHLabour).toEqual(component.estimateViewModel.laborUnits);
      expect(MeasurementSystem.MetricScale).toEqual(component.estimateViewModel.measurementSystem);
    });

    it('should set content language to de when CH Feature Flag is set on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(true);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'CH';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.isExistingEstimate = false;
      component.localizationLanguage = 'de';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(ContentLanguage.DECH).toEqual(component.estimateViewModel.contentLanguage);
    });

    it('should set content language to fr when localization language is fr and CH Feature Flag is set on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(true);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'CH';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.isExistingEstimate = false;
      component.localizationLanguage = 'fr';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(ContentLanguage.FRCH).toEqual(component.estimateViewModel.contentLanguage);
    });

    it('should set content language to de when CH Feature Flag is disabled and region is CH on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(false);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'CH';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.isExistingEstimate = false;
      component.localizationLanguage = 'de';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(ContentLanguage.DECH).toEqual(component.estimateViewModel.contentLanguage);
    });

    it('should set content language to en when region is US on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'US';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(ContentLanguage.EN).toEqual(component.estimateViewModel.contentLanguage);
    });

    it('should set content language to en when region is UK on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'UK';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(ContentLanguage.EN).toEqual(component.estimateViewModel.contentLanguage);
    });

    it('should set content language to en when region is CA on create estimate', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.region = 'CA';
      component.estimateViewModel = new EstimateViewModel('test');
      component.estimateViewModel.name = 'testName';
      component.estimateViewModel.estimateid = 'testEstimateId';
      component.estimateViewModel.measurementSystem = MeasurementSystem.MetricScale;

      component.ngOnInit();

      expect(ContentLanguage.EN).toEqual(component.estimateViewModel.contentLanguage);
    });

    it('should not show the "CH Labour" as an option when CH feature flag is disabled', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.isCHLicense$ = of(false);

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.allowedLaborUnits$.subscribe(laborUnits => emits.push(laborUnits));
      expect(emits).not.toContain(LaborUnits.CHLabour);
    });

    it('should NOT show a MCAA warning if the user has CH license and MCAA Labor token is expired', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.isCHLicense$ = of(true);
      stateServiceStub.mcaaAuthDetails$ = of(<any>{
        mcaaTokenExpired: true
      });

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.estimateForm = <any>{
        instance: {
          itemOption: jasmine.createSpy('itemOption')
        }
      };
      fixture.detectChanges();

      const emits = [];
      component.showDisabledMcaaLabor$.subscribe(showMcaaLabor => emits.push(showMcaaLabor));
      expect(emits[0]).toBeFalsy();
    });

    it('should show a MCAA warning if MCAA Labor token is expired and the user does not have a CH license', () => {
      const stateServiceStub: StateService = TestBed.inject(StateService);
      stateServiceStub.featureMCAALabor$ = of(true);
      stateServiceStub.isCHLicense$ = of(false);
      stateServiceStub.mcaaAuthDetails$ = of(<any>{
        mcaaTokenExpired: true
      });

      const fixture = TestBed.createComponent(NewestimateComponent);
      const component = fixture.componentInstance;
      component.estimateForm = <any>{
        instance: {
          itemOption: jasmine.createSpy('itemOption')
        }
      };
      fixture.detectChanges();

      const emits = [];
      component.showDisabledMcaaLabor$.subscribe(showMcaaLabor => emits.push(showMcaaLabor));
      expect(emits[0]).toBeTruthy();
    });
  });

  it('should reset locale according to the current region', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const resetLocaleSpy = spyOn(component, 'resetLocale');

    component.region = 'US';
    component.ngOnDestroy();

    expect(resetLocaleSpy).toHaveBeenCalledWith('en-US');
  });

  it('should reset locale to default when current region is undefined', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const resetLocaleSpy = spyOn(component, 'resetLocale');

    component.region = undefined;
    component.ngOnDestroy();

    expect(resetLocaleSpy).toHaveBeenCalledWith('en-US');
  });

  it('should format date', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const expectedDate = '09/24/2020, 03:10 PM'
    const date = new Date(2020, 8, 24, 15, 10, 10); // Thu Sep 24 2020 15:10:10 GMT+0300 (Eastern European Summer Time)

    const result = component.dateFormatter.formatter(date);

    expect(result).toEqual(expectedDate);
  });

  using.cases([new Date(2020, 8, 24, 15, 10, 10)], [new Date(2020, 8, 24)])
  .it('should return date if date is valid while parsing it', (date) => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const parseSpy = spyOn(component.dateFns, "parse").and.returnValues(date);
    const isValidSpy = spyOn(component.dateFns, "isValid").and.returnValues(true);
    const toDateSpy = spyOn(component.dateFns, "toDate").and.callThrough();

    const result = component.dateFormatter.parser(date);

    expect(result).toEqual(date);
    expect(parseSpy).toHaveBeenCalled();
    expect(isValidSpy).toHaveBeenCalled();
    expect(toDateSpy).toHaveBeenCalled();

  });

  using.cases(null, undefined, [''], ['invalid date'])
  .it('should return empty string if date is not valid while parsing it', (date) => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    const parseSpy = spyOn(component.dateFns, "parse").and.returnValues(date);
    const isValidSpy = spyOn(component.dateFns, "isValid").and.returnValues(false);
    const toDateSpy = spyOn(component.dateFns, "toDate").and.callThrough();

    const result = component.dateFormatter.parser(date);

    expect(result).toEqual('');
    expect(parseSpy).toHaveBeenCalled();
    expect(isValidSpy).toHaveBeenCalled();
    expect(toDateSpy).not.toHaveBeenCalled();
  });

  it('should reset form and emit canceled event when onCancel method is called', () => {
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;
    component.estimateForm = <any>{
      instance: {
        resetValues() { }
      }
    };
    spyOn(component.canceled, 'emit');
    spyOn(component.estimateForm.instance, 'resetValues')

    component.onCancel();

    expect(component.estimateForm.instance.resetValues).toHaveBeenCalled();
    expect(component.canceled.emit).toHaveBeenCalled();
  });

  it('should set estimateWbsTreeList when creating the component', () => {
    const referenceData = [
      <WbsReferenceData>{
        color: 'red',
        treeId: 'treeId',
        treeName: 'WorkBreakdown'
      }
    ];

    const expectedWbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId',
        name: 'WorkBreakdown'
      }
    ];
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.estimateWbsReferenceTrees$ = of(referenceData);
    const fixture = TestBed.createComponent(NewestimateComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.estimateWbsTreeList).toEqual(expectedWbsTreeList);
  });
});
