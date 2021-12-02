import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { SubquotelistComponent } from './subquotelist.component';
import { of, Observable } from 'rxjs';
import { Component, Input } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

class SubContractorMock implements SubContractor{
  id: string;     name: string;
  subtotal: number;
  tax: number;
  markup: number;
  overhead: number;
  calculated: boolean;
  subContractors: SubContractor[];
  total: number;
  deleted: boolean;
  using:boolean;
  lumpSum: number;
  active: boolean;
}

@Component({ template: '', selector: 'mep-subquote' })
  class SubquoteMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() subContractor: SubContractor;
    @Input() isEditing: boolean;
    @Input() index: number;
  }

describe('SubquotelistComponent', () => {
  let component: SubquotelistComponent;
  let fixture: ComponentFixture<SubquotelistComponent>;
  let closeoutFacadeStub: CloseoutFacade;


  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {},
    updateQuote() {},
    updateQuoteUsingLineItemData() {}
  }

  const dummyEstimate = <any>{
    version: 1,
  };

  let estimateFacadeStub: HcuiEstimatesFacade;
  estimateFacadeStub = <any>{
    selectedEstimate$: of(dummyEstimate),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SubquotelistComponent, SubquoteMockComponent ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubquotelistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    { estimateVersion: 1, expectedResponse: false },
    { estimateVersion: 2, expectedResponse: true },
  ].forEach((testCase) => {
    it('estimatesFacade.selectedEstimate$ should set isV2Estimate to correct value', () => {
      const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
      const testEstimate = <any>{
        version: testCase.estimateVersion,
      };
      estimateFacade.selectedEstimate$ = of(testEstimate);

      const fixture = TestBed.createComponent(SubquotelistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isV2Estimate).toEqual(testCase.expectedResponse);
    });
  });

  it('should set isV2Estimate to false if selectedEstimate is undefined', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    estimateFacade.selectedEstimate$ = of(undefined);

    const fixture = TestBed.createComponent(SubquotelistComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isV2Estimate).toEqual(false);
  })

  it('should call beginEdit', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.name = 'test new name';
    component.beginEdit(subContractorModel);
    expect(component.currentlyEditingSubContractor).toEqual(subContractorModel);
    expect(component.originalSubContractorName).toEqual('test new name');
  });

  it('should call cancelEdit', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.name = 'test';
    component.originalSubContractorName = 'originalNameTest';

    component.currentlyEditingSubContractor = subContractorModel;

    component.cancelEdit(subContractorModel);
    expect(component.currentlyEditingSubContractor).toBeNull();
    expect(subContractorModel.name).toEqual('originalNameTest');
  });

  it('should call closeout facade on edit accept', () => {
    const subModel = new SubContractorMock();
    subModel.name = 'new name';

    component.currentlyEditingSubContractor = null;
    component.isV2Estimate = false;
    expect(component.acceptEdit(subModel)).toBeFalsy();

    component.currentlyEditingSubContractor = subModel;
    component.originalSubContractorName = 'original name';

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.acceptEdit(subModel);
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
    expect(component.currentlyEditingSubContractor).toBeNull();
  });

  it('should call updateQuoteUsingLineItemData from closeout facade on edit accept for v2 estimates', () => {
    const subModel = new SubContractorMock();
    subModel.name = 'new name';

    component.currentlyEditingSubContractor = null;
    component.isV2Estimate = true;
    expect(component.acceptEdit(subModel)).toBeFalsy();

    component.currentlyEditingSubContractor = subModel;
    component.originalSubContractorName = 'original name';

    spyOn(closeoutFacadeStub, 'updateQuoteUsingLineItemData');
    component.acceptEdit(subModel);
    expect(closeoutFacadeStub.updateQuoteUsingLineItemData).toHaveBeenCalled();
    expect(component.currentlyEditingSubContractor).toBeNull();
  });

  it('should return correct value with isEditing', () => {
    const subModel = new SubContractorMock();
    subModel.id = "1";

    expect(component.isEditing(subModel)).toBeFalsy();
    component.currentlyEditingSubContractor = subModel;
    expect(component.isEditing(subModel)).toBeTruthy();
  });

  it('should handle Enter/Escape keyup events', () => {
    // set up for private method
    const subContractorGroupModel = new SubContractorMock();
    subContractorGroupModel.name = 'test';
    component.isV2Estimate = false;
    component.currentlyEditingSubContractor = subContractorGroupModel;

    const keyUpEnter = new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' });
    spyOn(component, 'acceptEdit');
    document.dispatchEvent(keyUpEnter);
    expect(component.acceptEdit).toHaveBeenCalled();

    //component.currentlyEditingSubContractorGroup = subContractorGroupModel;
    const keyUpEscape = new KeyboardEvent('keyup', { bubbles: true, key: 'Escape' });
    spyOn(component, 'cancelEdit');
    document.dispatchEvent(keyUpEscape);
    expect(component.cancelEdit).toHaveBeenCalled();
  });

  it('should handle mouseup', () => {
    // set up for private method
    const subContractorGroupModel = new SubContractorMock();
    subContractorGroupModel.name = 'test';
    component.isV2Estimate = false;
    component.currentlyEditingSubContractor = subContractorGroupModel;

    // Mock Attr to pass to the function
    var testEl = document.createAttribute('data-save');
    testEl.value = 'true';

    // Test with good value
    spyOn(component, 'acceptEdit');
    component.handleMouseup(testEl);
    expect(component.acceptEdit).toHaveBeenCalled();

    const subGroupModelBad = new SubContractorMock();
    subGroupModelBad.name = '';
    component.currentlyEditingSubContractor = subGroupModelBad;

    // Test with bad value
    spyOn(component, 'cancelEdit');
    component.handleMouseup(testEl);
    expect(component.cancelEdit).toHaveBeenCalled();
  });

  it('should delete sub contractor on deleteSubContractor', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.deleted = false;
    component.isV2Estimate = false;

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.deleteSubContractor(subContractorModel);
    expect(subContractorModel.deleted).toBeTruthy();
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
  });

  it('should delete sub contractor and call updateQuoteUsingLineItemData from closeout facade on deleteSubContractor for v2 estimates', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.deleted = false;
    component.isV2Estimate = true;

    spyOn(closeoutFacadeStub, 'updateQuoteUsingLineItemData');
    component.deleteSubContractor(subContractorModel);
    expect(subContractorModel.deleted).toBeTruthy();
    expect(closeoutFacadeStub.updateQuoteUsingLineItemData).toHaveBeenCalled();
  });

  it('should set quote active after calling onUseQuote', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.active = false;
    component.isV2Estimate = false;

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.onUseQuote(subContractorModel, 1);
    expect(subContractorModel.active).toBeTruthy();
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
  });

  it('should set quote active and call updateQuoteUsingLineItemData from closeout facade after calling onUseQuote for v2 estimates', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.active = false;
    component.isV2Estimate = true;

    spyOn(closeoutFacadeStub, 'updateQuoteUsingLineItemData');
    component.onUseQuote(subContractorModel, 1);
    expect(subContractorModel.active).toBeTruthy();
    expect(closeoutFacadeStub.updateQuoteUsingLineItemData).toHaveBeenCalled();
  });

  it('onUpdateQuote() should call closeoutFacade.updateQuote() for v1 estimates', () => {
    spyOn(closeoutFacadeStub, 'updateQuote');
    component.isV2Estimate = false;

    component.onUpdateQuote(null, 42);
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
  });


  it('onUpdateQuote() should call closeoutFacade.updateQuoteUsingLineItemData()', () => {
    spyOn(closeoutFacadeStub, 'updateQuoteUsingLineItemData');
    component.isV2Estimate = true;

    component.onUpdateQuote(null, 42);
    expect(closeoutFacadeStub.updateQuoteUsingLineItemData).toHaveBeenCalled();
  });
});
