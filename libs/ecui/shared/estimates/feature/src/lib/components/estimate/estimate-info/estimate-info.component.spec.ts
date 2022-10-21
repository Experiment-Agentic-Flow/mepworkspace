import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimateInfoComponent } from './estimate-info.component';
//import { Estimate } from '../spreadsheet/data/Estimate';
import { EstimateError, EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository, UnitsFacade } from '@hcworkspace/ecui/shared/units/data-access';
import { UiCommonModule, SuggestionSelection, UnitSearchType } from '@hcworkspace/ecui/ui-common';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';

describe(EstimateInfoComponent.name, () => {
  let component: EstimateInfoComponent;
  let fixture: ComponentFixture<EstimateInfoComponent>;

  beforeEach(waitForAsync(() => {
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

    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        MatIconModule,
        RouterTestingModule,
        HttpClientTestingModule,
        UiCommonModule,
        TranslocoTestingModule
      ],
      declarations: [EstimateInfoComponent, FormatDatePipe],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateInfoComponent);
    component = fixture.componentInstance;
    component.estimate = new Estimate('1', 'test');
    component.estimate.info.projectSize = 1000;
    component.estimate.info.projectUnit = 'm2';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.name.value).toBe('test');
    expect(component.sizeLogic.value).toBe('1000');
    expect(component.unitLogic.value).toBe('m2');
  });

  it('changeName', () => {
    component.changeName();

    const spy = spyOn(component.updated, 'emit');
    component.name.setValueDirect('ABC');
    component.changeName();

    expect(spy).toHaveBeenCalled();
    expect(component.estimate.name).toBe('ABC');
  });

  it('changeSize', () => {
    component.changeSize();

    const spy = spyOn(component.updated, 'emit');
    component.sizeLogic.setValueDirect('1234.56');
    component.changeSize();

    expect(spy).toHaveBeenCalled();
    expect(component.estimate.info.projectSize).toBe(1234.56);
  });

  it('onUnitEntered', () => {
    const u1 = new UnitDto();
    u1.code =  'sqft';
    const u2 = new UnitDto();
    u2.code =  'm2';
    component.unitSearchProvider.setItems([u1, u2]);

    component.unitLogic.value = 'sqft';
    component.onUnitEntered();
    expect(component.estimate.info.projectUnit).toBe('sqft');

    component.unitLogic.value = 'aaa';
    component.onUnitEntered();
    expect(component.unitLogic.hasError).toBeTruthy();

    component.unitLogic.value = 'abc';
    component.onUnitEntered();

    component.unitLogic.value = '';
    component.onUnitEntered();
    expect(component.unitLogic.hasValue).toBeFalsy();
  });

  it('sidePanelVisible', () => {
    component.sidePanelVisible = false;
    component.estimate = undefined;

    component.sidePanelVisible = true;
    expect(component.name.errorCode).toBe('');
    expect(component.unitLogic.errorCode).toBe('');
    expect(component.sizeLogic.errorCode).toBe('');
    expect(component.sizeLogic.errorArgs).toBe(undefined);
  });

  it('onUnitSelected', () => {
    const u1 = new UnitDto();
    u1.name = 'sqft';
    u1.code =  'sqft';

    const u2 = new UnitDto();
    u1.name = 'm2';
    u2.code =  'm2';

    const selection = new SuggestionSelection();
    const v = new UnitDto();
    v.name = 'sqft';
    v.code =  'sqft';
    selection.suggestion = new UnitSearchType(v, v.code);
    component.unitSearchProvider.setItems([u1, u2]);

    component.onUnitSelected(selection);
    expect(component.unitLogic.hasError).toBeFalsy();

    component.unitLogic.value = 'sqft';
    component.onUnitSelected(selection);
    expect(component.unitLogic.hasError).toBeFalsy();
    // else path
    selection.suggestion = new UnitSearchType(v, undefined);
    component.onUnitSelected(selection);
  });

  it('ngOnInit', () => {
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
    component.ngOnInit();
    expect(component.estimates.length).toBe(1);

    const loadError = new EstimateError('load', 'error');
    const loadErrorSpy = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(loadError) as any);
    component.ngOnInit();
    expect(loadErrorSpy).toHaveBeenCalled();

    // let units = new UnitOfMeasureAndMetadata();
    // let unit = new UnitDto();
    // unit.code =  'sqft';
    // let allUnitOfMeasureAndMetadata = [new UnitDto(), unit];
    // units.uom = allUnitOfMeasureAndMetadata;
    // const spy = spyOnProperty(unitsFacade, 'allUnitOfMeasureAndMetadata$').and.returnValue(of(units));
    // component.ngOnInit();
    // expect(spy).toHaveBeenCalled();
  });

  it('get empty name and size', () => {
    component.name.value = '';
    component.sizeLogic.value = '';
    expect(component.toolTipEstimateName).toEqual('');
    expect(component.toolTipProjectSize).toEqual('');
  });

  it('validate Name on Blur', () => {
    component.estimates = [new MEPEstimateDto()];
    component.estimates[0].id = '2';
    component.name.value = '';
    component.name.validateBlur();
    expect(component.name.errorCode).toBe('fieldIsRequired');
    // Coverage
    component.beginEdit();
  });

  it('on pressing enter key after editing estimate name', () => {
    component.onKeyUp({ key: 'Enter' } as KeyboardEvent);
    expect(document.getElementById('project-size').focus).toBeTruthy();

    document.getElementById('project-size').id = 'id';
    component.onKeyUp({ key: 'Enter' } as KeyboardEvent);
    expect(document.getElementById('project-size')).toBeNull();

    component.onKeyUp({ key: 'Tab' } as KeyboardEvent);
    expect(document.getElementById('project-size')).toBeNull();
  });

});
