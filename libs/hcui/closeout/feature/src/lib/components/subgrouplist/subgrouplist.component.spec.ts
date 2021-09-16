import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgrouplistComponent } from './subgrouplist.component';
import { MockComponent } from 'ng-mocks';
import { SubaddgroupComponent } from '../subaddgroup/subaddgroup.component';
import { SubgroupComponent } from '../subgroup/subgroup.component';
import { SubaddquoteComponent } from '../subaddquote/subaddquote.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { SubContractorGroup, SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/gainsight';

class SubContractorGroupMock implements SubContractorGroup{
  id: string;     
  name: string;
  subtotal: number;
  tax: number;
  markup: number;
  overhead: number;
  calculated: boolean;
  subContractors: SubContractor[];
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

  const aptrinsicStub = <any> {
    aptrinsicTrack(e, o) {},

    CL_ChangeDirectLaborType:  "Closeout - Change Direct Labor Type",
    NewType: "NewType",
    WasOldFilledIn: "Was Old Filled In",
    IsNewFilledIn: "Is New Filled In",
  
    CL_ChangeTax: "Closeout - Change Tax",
    CL_ChangeOverhead: "Closeout - Change Overhead",
    CL_ChangeMarkup: "Closeout - Change Markup",
    CL_ChangeAdjustment:"Closeout - Change Adjustment", 
  
    Activity: "Activity",
    Level: "Level",
    IsChange: "Is Change",
    Value: "Value",
  
    CL_ChangeBurden: "Closeout - Change Burden",
    CL_ChangeFringe: "Closeout - Change Fringe",
    TableType: "Table Type",
    AreBothPopulated: "Are Both Populated",
  
    CL_ChangeCalcLaborName: "Closeout - Change Calculated Labor Name",
    RowNum: "Row #",
    NewName: "New Name"
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
        { provide: AptrinsicService, useFactory: () => aptrinsicStub}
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
    var mock = new SubContractorGroupMock();
    mock.subContractors = new Array<SubContractor>();
    mock.subContractors.push( { id: '', name: '', using: true, lumpSum: 1, deleted: false, active: true });
    component.subGroupState = new Array< SubContractorGroupMock>();
    component.subGroupState.push(mock);
    
   const subContractorGroupModel = new SubContractorGroupMock();
   spyOn(closeoutFacadeStub, 'updateSub');
   component.footerDataChange(subContractorGroupModel);
   expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call footerDataChange tax', () => {
    var mock = new SubContractorGroupMock();
    mock.subContractors = new Array<SubContractor>();
    mock.subContractors.push( { id: '', name: '', using: true, lumpSum: 1, deleted: false, active: true });
    component.subGroupState = new Array< SubContractorGroupMock>();
    component.subGroupState.push(mock);
    
   const subContractorGroupModel = new SubContractorGroupMock();
   subContractorGroupModel.tax = 1;
   spyOn(closeoutFacadeStub, 'updateSub');
   component.footerDataChange(subContractorGroupModel);
   expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });


  it('should call footerDataChange overhead', () => {
    var mock = new SubContractorGroupMock();
    mock.subContractors = new Array<SubContractor>();
    mock.subContractors.push( { id: '', name: '', using: true, lumpSum: 1, deleted: false, active: true });
    component.subGroupState = new Array< SubContractorGroupMock>();
    component.subGroupState.push(mock);
    
   const subContractorGroupModel = new SubContractorGroupMock();
   subContractorGroupModel.overhead = 1;
   spyOn(closeoutFacadeStub, 'updateSub');
   component.footerDataChange(subContractorGroupModel);
   expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call footerDataChange markup', () => {
    var mock = new SubContractorGroupMock();
    mock.subContractors = new Array<SubContractor>();
    mock.subContractors.push( { id: '', name: '', using: true, lumpSum: 1, deleted: false, active: true });
    component.subGroupState = new Array< SubContractorGroupMock>();
    component.subGroupState.push(mock);
    
   const subContractorGroupModel = new SubContractorGroupMock();
   subContractorGroupModel.markup = 1;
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

  describe('subContractorGroups()', () => {
    it('should set values for subGroupState, subContractorGroupsModels, subContractorGroupDataSource', () => {
      // Arrange
      const mockContractorGroupArray: SubContractorGroup[] = [ 
        { ...new SubContractorGroupMock(), id: 'abc123' },
        { ...new SubContractorGroupMock(), id: 'def456' }
      ];
      const validSpy = spyOn<any>(component, 'isSubContractorGroupEditValid').and.returnValue(true);
      component.currentlyEditingSubContractorGroup = { ...new SubContractorGroupMock(), id: 'def456' };
      component.subContractorGroupDataSource = null;

      // Act
      component.subContractorGroups = mockContractorGroupArray;
      fixture.detectChanges;

      // Assert
      expect(component.subGroupState.length).toEqual(2);
      expect(component.subGroupState[0].id).toEqual('abc123');
      expect(validSpy).toHaveBeenCalled();
      expect(component.subContractorGroupsModels.length).toEqual(2);
      expect(component.subContractorGroupsModels[1].id).toEqual('def456');
      expect(component.subContractorGroupDataSource).toBeTruthy();
    })    
  })

});
