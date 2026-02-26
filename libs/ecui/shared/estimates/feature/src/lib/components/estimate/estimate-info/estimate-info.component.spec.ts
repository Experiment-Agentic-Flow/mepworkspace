import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { SimpleChanges, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateInfoComponent } from './estimate-info.component';
import { EstimateError, EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository, UnitsFacade } from '@hcworkspace/ecui/shared/units/data-access';
import { KeyboardEventKey, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';

describe(EstimateInfoComponent.name, () => {
  let component: EstimateInfoComponent;
  let fixture: ComponentFixture<EstimateInfoComponent>;

  beforeEach(async() => {
    const unitsFacadeStub = <any>{
      get allUnitOfMeasureAndMetadata$() {
        return of(null);
      },
      loadAllUnitOfMeasureAndMetadata() {},
      clearUnits() {}
    };
    const unitRepositoryStub = <any>{
      getUnits: () =>  {
          return of([]);
      }
    };
    const estimatesFacadeStub = <any>{
      get allEstimates$() {
        return of([]);
      },
      get error$() {
        return of(null);
      },
      get createdEstimate$() {
        return of(null);
      },
      loadAll() {},
      clearEstimatesState() {},
      createEstimate() {}
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        HttpClientTestingModule,
        UiCommonModule,
        FormatDatePipe,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      
      ],
      declarations: [EstimateInfoComponent],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateInfoComponent);
    component = fixture.componentInstance;
    component.estimate = new Estimate('1', 'test');
    component.estimate.estimateInfo.sections.jobEstimate.jobSize = 1000;
    component.estimate.estimateInfo.sections.jobEstimate.jobUnit = 'm2';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('changeName', () => {
    component.changeName();

    const spy = spyOn(component.estimateUpdated, 'emit');
    component.nameLogic.setValueDirect('ABC');
    component.changeName();

    expect(spy).toHaveBeenCalled();
    expect(component.estimate.name).toBe('ABC');
  });

  it('sidePanelVisible', () => {
    component.sidePanelVisible = false;
    component.estimate = undefined;

    component.sidePanelVisible = true;
    expect(component.nameLogic.errorCode).toBe('');
  });

  it('should initializeFromEstimate', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    let estimate = new MEPEstimateDto();
    estimate.id = '2';
    estimate.name = 'project';
    estimate.createdDate = new Date();
    const estimateList = [];
    estimateList.push(estimate);
    estimate = new MEPEstimateDto();
    estimate.id = '1';
    estimate.name = 'new project';
    estimate.createdDate = new Date();
    estimateList.push(estimate);

    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([estimateList]) as any);
    component.initialize();
    expect(component.estimates.length).toBe(1);

    const loadError = new EstimateError('load', 'error');
    const loadErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(loadError) as any);
    component.initialize();
    expect(loadErrorSpy).toHaveBeenCalled();
  });

  it('should initializeFromEstimate', () => {
    let estimate = new Estimate("2");
    estimate.name = 'project';

    let changes: SimpleChanges = { estimate: new SimpleChange(undefined, estimate, true)};

    component.ngOnChanges(changes);

    expect(component.estimateInfoData).toBeDefined();
    expect(component.estimateInfoData.estimateDataEntryLogicRows.length).toBeGreaterThan(0);
    expect(component.estimateInfoData.clientDataEntryLogicRows.length).toBeGreaterThan(0);
  });

  it('should ngOnChanges', () => {
    let estimate = new Estimate("2");
    estimate.name = 'project';
    component.initializeFromEstimate(estimate);

    expect(component.estimateInfoData).toBeDefined();
    expect(component.estimateInfoData.estimateDataEntryLogicRows.length).toBeGreaterThan(0);
    expect(component.estimateInfoData.clientDataEntryLogicRows.length).toBeGreaterThan(0);
  });

  it('get empty name', () => {
    component.nameLogic.value = '';
    expect(component.toolTipEstimateName).toEqual('');
  });


  it('should languageChanged', () => {
    let estimate = new Estimate("2");
    estimate.name = 'project';
    component.initializeFromEstimate(estimate);
    const spy = spyOn(component.estimateInfoData, 'languageChanged');
    component.languageChanged();
    expect(spy).toHaveBeenCalled();
  });

  it('validate Name on Blur', () => {
    component.estimates = [new MEPEstimateDto()];
    component.estimates[0].id = '2';
    component.nameLogic.value = '';
    component.nameLogic.validateBlur();
    expect(component.nameLogic.errorCode).toBe('fieldIsRequired');
    // Coverage
    component.beginEdit();
  });

  it('should check result of fieldNameToElementId', () => {
    expect(component.fieldNameToElementId('test1')).toBe('estinfo-id:test1');
  });  

  it('should setFocusToFieldByFieldName', () => {
    const spy = spyOn(component['focusHelper'], 'requestFocusAndSelectOnId');

    component.setFocusToFieldByFieldName('test1');
    expect(spy).toHaveBeenCalledWith('estinfo-id:test1');
  });  

  it('should handle onKeyUpName of Escape to revert the entered value', () => {
    const event1 = { key: KeyboardEventKey.F2 } as KeyboardEvent
    const event2 = { key: KeyboardEventKey.Escape } as KeyboardEvent

    const spy = spyOn(component.nameLogic, 'revertToOriginal');
    component.onKeyUpName(event1);
    expect(spy).toHaveBeenCalledTimes(0);
    component.onKeyUpName(event2);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
