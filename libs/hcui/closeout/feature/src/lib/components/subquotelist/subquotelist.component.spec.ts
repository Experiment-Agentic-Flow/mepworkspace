import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { SubquotelistComponent } from './subquotelist.component';
import { of, Observable } from 'rxjs';
import { Component, Input } from '@angular/core';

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
    updateQuote() {}
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SubquotelistComponent, SubquoteMockComponent ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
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
    expect(component.acceptEdit(subModel)).toBeFalsy();

    component.currentlyEditingSubContractor = subModel;
    component.originalSubContractorName = 'original name';

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.acceptEdit(subModel);
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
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

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.deleteSubContractor(subContractorModel);
    expect(subContractorModel.deleted).toBeTruthy();
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
  });

  it('should set quote active after calling onUseQuote', () => {
    const subContractorModel = new SubContractorMock();
    subContractorModel.active = false;

    spyOn(closeoutFacadeStub, 'updateQuote');
    component.onUseQuote(subContractorModel, 1);
    expect(subContractorModel.active).toBeTruthy();
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
  });

  it('onUpdateQuote() should call closeoutFacade.updateQuote()', () => {
    spyOn(closeoutFacadeStub, 'updateQuote');
    component.onUpdateQuote(null, 42);
    expect(closeoutFacadeStub.updateQuote).toHaveBeenCalled();
  });
});
