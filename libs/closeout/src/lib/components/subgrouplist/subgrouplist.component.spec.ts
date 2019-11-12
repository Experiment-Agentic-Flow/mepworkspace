import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgrouplistComponent } from './subgrouplist.component';
import { MockComponent } from 'ng-mocks';
import { SubaddgroupComponent } from '../subaddgroup/subaddgroup.component';
import { SubgroupComponent } from '../subgroup/subgroup.component';
import { SubaddquoteComponent } from '../subaddquote/subaddquote.component';
import { CloseoutFacade, SubContractorGroup, SubContractor } from '@hcworkspace/persist';
import { of, Observable } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input } from '@angular/core';

class SubContractorGroupMock implements SubContractorGroup{
  id: string;     name: string;
  subtotal: number;
  tax: number;
  markup: number;
  overhead: number;
  calculated: boolean;
  subContractors: import("../../../../../persist/src").SubContractor[];
  total: number;
  deleted: boolean;
}

@Component({ template: '', selector: 'mep-subquotelist' })
  class SubquotelistMockComponent {
    @Input() currencySymbol$: Observable<string>;
    @Input() subContractors: SubContractor[];
  }

@Component({ template: '', selector: 'mep-subgroupfooter' })
class SubgroupfooterMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorGroup: SubContractor[];
  @Input() index: number;
}

describe('SubgrouplistComponent', () => {
  let component: SubgrouplistComponent;
  let fixture: ComponentFixture<SubgrouplistComponent>;
  let closeoutFacadeStub: CloseoutFacade;


  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
      declarations: [ SubgrouplistComponent,
      SubquotelistMockComponent,
      SubgroupfooterMockComponent,
      MockComponent(SubaddgroupComponent),
      MockComponent(SubgroupComponent),
      MockComponent(SubaddquoteComponent)
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgrouplistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should call footerDataChange', () => {
   const subContractorGroupModel = new SubContractorGroupMock();
   spyOn(closeoutFacadeStub, 'updateSub');
   component.footerDataChange(subContractorGroupModel);
   expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call beginEdit', () => {
    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.name = 'test';
    component.beginEdit(subContractorGroupModel);
    expect(component.currentlyEditingSubContractorGroup).toEqual(subContractorGroupModel);
    expect(component.currentlyEditingSubContractorGroup.name).toEqual('test');
  });

  it('should call cancelEdit', () => {
    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.name = 'test';
    component.originalSubContractorGroupName = 'originalNameTest';

    component.currentlyEditingSubContractorGroup = subContractorGroupModel;

    component.cancelEdit(subContractorGroupModel);
    expect(component.currentlyEditingSubContractorGroup).toBeNull();
    expect(subContractorGroupModel.name).toEqual('originalNameTest');
  });

  it('should delete SubGroup', () => {
    const e = '';
    const subContractorGroupModel = new SubContractorGroupMock();
    spyOn(closeoutFacadeStub, 'updateSub');
    component.deleteSubGroup(e,2,subContractorGroupModel);
    expect(subContractorGroupModel.deleted).toEqual(true);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should correctly indicate if editing', () => {
    const subContractorGroupModel = new SubContractorGroupMock();

    component.currentlyEditingSubContractorGroup = null;
    expect(component.isEditing(subContractorGroupModel)).toBeFalsy();

    const newGroupModel = new SubContractorGroupMock();
    newGroupModel.id = "3";

    expect(component.isEditing(subContractorGroupModel)).toBeFalsy();
    component.currentlyEditingSubContractorGroup = newGroupModel;

    expect(component.isEditing(newGroupModel)).toBeTruthy();
  });


  it('should call closeout facade on edit accept', () => {
    const groupModel = new SubContractorGroupMock();
    component.currentlyEditingSubContractorGroup = null;
    expect(component.acceptEdit(groupModel)).toBeFalsy();

    component.currentlyEditingSubContractorGroup = groupModel;
    spyOn(closeoutFacadeStub, 'updateSub');
    component.acceptEdit(groupModel);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
    expect(component.currentlyEditingSubContractorGroup).toBeNull();
  });

  it('should handle Enter/Escape keyup events', () => {
    // set up for private method
    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.name = 'test';
    component.currentlyEditingSubContractorGroup = subContractorGroupModel;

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
    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.name = 'test';
    component.currentlyEditingSubContractorGroup = subContractorGroupModel;

    // Mock Attr to pass to the function
    var testEl = document.createAttribute('data-save');
    testEl.value = 'true';

    // Test with good value
    spyOn(component, 'acceptEdit');
    component.handleMouseup(testEl);
    expect(component.acceptEdit).toHaveBeenCalled();

    const subGroupModelBad = new SubContractorGroupMock();
    subGroupModelBad.name = '';
    component.currentlyEditingSubContractorGroup = subGroupModelBad;

    // Test with bad value
    spyOn(component, 'cancelEdit');
    component.handleMouseup(testEl);
    expect(component.cancelEdit).toHaveBeenCalled();
  });

});
