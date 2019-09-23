import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EstimatesFacade, PersistConfigService, EstimateViewModel, Estimate } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewestimateComponent } from './newestimate.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { hot } from 'jasmine-marbles';
import { LogsFacade } from '@hcworkspace/logger';

describe('NewestimateComponent', () => {
  let component: NewestimateComponent;
  let fixture: ComponentFixture<NewestimateComponent>;

  beforeEach(async(() => {

    const estimateFacadeStub = {
      allEstimates$: of([]),
      loaded$: of(),
      createEstimate: () => { },
      editEstimate: () => { },
      get EstimateCreatePopupVisibleStatus$() {return of (false);},
      get EstimateEditPopupVisibleStatus$() {return of (false);},
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule, HttpClientTestingModule, UiCommonModule],
      declarations: [NewestimateComponent],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: LogsFacade, useValue: {} }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate CallBack EstimateId Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'string',
      isDeleted: false,
      projectId: '',
      estimateid: 'string',   // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: []
    };

    const allEstimates = [est];

    component.alive = true;
    const facadeStub = TestBed.get(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const res = component.validateCallBackEstimateIdNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(res).toBeTruthy();
  }));


  it('should validate CallBack Estimate name Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'def',
      isDeleted: false,
      projectId: '',
      estimateid: 'string',   // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: []
    };

    const allEstimates = [est];

    component.alive = true;
    const facadeStub = TestBed.get(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const res = component.validateCallBackEstimateNameNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(res).toBeTruthy();
  }));

  it('should create estimate on Form Submit', () => {

    component.estimateViewModel = new EstimateViewModel('smokey');

    component.estimateForm = <any>{ instance: { resetValues() { }, validate() { return { isValid: true } } } };

    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

    const logsFacadeStub = TestBed.get(LogsFacade);
    logsFacadeStub.saveLog = () => { }

    component.onFormSubmit({ preventDefault: function () { } });

    expect(newEstimateSpy).toHaveBeenCalled();
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.id = '124';

    const editstimateSpy = spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();
    component.onFormSubmit({ preventDefault: function () { } });

    expect(editstimateSpy).toHaveBeenCalled();
  });

 
});
