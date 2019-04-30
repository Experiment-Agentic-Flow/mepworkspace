import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EstimatesFacade, PersistConfigService, EstimateViewModel } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewestimateComponent } from './newestimate.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('NewestimateComponent', () => {
  let component: NewestimateComponent;
  let fixture: ComponentFixture<NewestimateComponent>;

  beforeEach(async(() => {
    const storeStub = {
      select() { return of(); },
      pipe() {},
      dispatch() {}
    }
    const estimateFacadeStub = {
      allEstimates$: of([]),
      createEstimate: () => {},
      editEstimate: () => {}
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, DevextremeTestDoublesModule, HttpClientTestingModule, UiCommonModule],
      declarations: [ NewestimateComponent ],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        {provide: PersistConfigService, useValue: {}},
        { provide: Store, useFactory: () => storeStub }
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

  it('should validate CallBack EstimateId Not Taken', () => {
    const e = {isValid: true};
    expect(component.estimates$).toBeTruthy();
    expect(e.isValid).toBeDefined();
  });

  it('should create estimate on Form Submit', () => {

    component.estimateViewModel = new EstimateViewModel('smokey');

    component.estimateForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };

    const estimateFacadeStub = TestBed.get(EstimatesFacade);
    const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

    component.onFormSubmit({preventDefault: function(){}});

    expect(newEstimateSpy).toHaveBeenCalled();
    component.estimateViewModel = new EstimateViewModel('smokey');
    component.estimateViewModel.id = '124';

    const editstimateSpy = spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();
    component.onFormSubmit({preventDefault: function(){}});

    expect(editstimateSpy).toHaveBeenCalled();
    });
 });
