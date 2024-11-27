import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgrouplistComponent } from './subgrouplist.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SubaddgroupComponent } from '../subaddgroup/subaddgroup.component';
import { SubgroupComponent } from '../subgroup/subgroup.component';
import { SubaddquoteComponent } from '../subaddquote/subaddquote.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { SubContractorGroup, SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { of, Observable, NEVER } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { Component, Input } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

class SubContractorGroupMock implements SubContractorGroup {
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
  let estimatesFacadeStub: HcuiEstimatesFacade;
  const subContractorGroupMock = new SubContractorGroupMock();

  beforeEach(waitForAsync(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    spyOnAllFunctions(closeoutFacadeStub);

    estimatesFacadeStub = MockService(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = NEVER;

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacadeStub },
      ],
      declarations: [
        SubgrouplistComponent,
        SubquotelistMockComponent,
        SubgroupfooterMockComponent,
        MockComponent(SubaddgroupComponent),
        MockComponent(SubgroupComponent),
        MockComponent(SubaddquoteComponent),
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgrouplistComponent);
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
      const testEstimate = {
        version: testCase.estimateVersion,
      } as Estimate;
      estimatesFacadeStub.selectedEstimate$ = of(testEstimate);

      const fixture = TestBed.createComponent(SubgrouplistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isV2Estimate).toEqual(testCase.expectedResponse);
    });
  });

  it('should call footerDataChange and updateSub from CloseoutFacade', () => {
    subContractorGroupMock.subContractors = new Array<SubContractor>();
    subContractorGroupMock.subContractors.push({
      id: '',
      name: '',
      using: true,
      lumpSum: 1,
      deleted: false,
      active: true,
    });
    component.isV2Estimate = false;
    component.subGroupState = new Array<SubContractorGroupMock>();
    component.subGroupState.push(subContractorGroupMock);

    const subContractorGroupModel = new SubContractorGroupMock();
    component.footerDataChange(subContractorGroupModel);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call footerDataChange tax', () => {
    subContractorGroupMock.subContractors = new Array<SubContractor>();
    subContractorGroupMock.subContractors.push({
      id: '',
      name: '',
      using: true,
      lumpSum: 1,
      deleted: false,
      active: true,
    });
    component.isV2Estimate = false;
    component.subGroupState = new Array<SubContractorGroupMock>();
    component.subGroupState.push(subContractorGroupMock);

    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.tax = 1;
    component.footerDataChange(subContractorGroupModel);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call footerDataChange overhead', () => {
    subContractorGroupMock.subContractors = new Array<SubContractor>();
    subContractorGroupMock.subContractors.push({
      id: '',
      name: '',
      using: true,
      lumpSum: 1,
      deleted: false,
      active: true,
    });
    component.isV2Estimate = false;
    component.subGroupState = new Array<SubContractorGroupMock>();
    component.subGroupState.push(subContractorGroupMock);

    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.overhead = 1;
    component.footerDataChange(subContractorGroupModel);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call footerDataChange markup', () => {
    subContractorGroupMock.subContractors = new Array<SubContractor>();
    subContractorGroupMock.subContractors.push({
      id: '',
      name: '',
      using: true,
      lumpSum: 1,
      deleted: false,
      active: true,
    });
    component.isV2Estimate = false;
    component.subGroupState = new Array<SubContractorGroupMock>();
    component.subGroupState.push(subContractorGroupMock);

    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.markup = 1;
    component.footerDataChange(subContractorGroupModel);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should call footerDataChange and updateSubUsingLineItemData from CloseoutFacade for v2 estimates', () => {
    subContractorGroupMock.subContractors = new Array<SubContractor>();
    subContractorGroupMock.subContractors.push({
      id: '',
      name: '',
      using: true,
      lumpSum: 1,
      deleted: false,
      active: true,
    });
    component.isV2Estimate = true;
    component.subGroupState = new Array<SubContractorGroupMock>();
    component.subGroupState.push(subContractorGroupMock);

    const subContractorGroupModel = new SubContractorGroupMock();
    component.footerDataChange(subContractorGroupModel);
    expect(closeoutFacadeStub.updateSubUsingLineItemData).toHaveBeenCalled();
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
    component.isV2Estimate = false;
    component.deleteSubGroup(e, 2, subContractorGroupModel);
    expect(subContractorGroupModel.deleted).toEqual(true);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
  });

  it('should delete SubGroup and call updateSubUsingLineItemData from closeout facade for v2 estimates', () => {
    const e = '';
    component.isV2Estimate = true;
    component.deleteSubGroup(e, 2, subContractorGroupMock);
    expect(subContractorGroupMock.deleted).toEqual(true);
    expect(closeoutFacadeStub.updateSubUsingLineItemData).toHaveBeenCalled();
  });

  it('should correctly indicate if editing', () => {
    const subContractorGroupModel = new SubContractorGroupMock();

    component.currentlyEditingSubContractorGroup = null;
    expect(component.isEditing(subContractorGroupModel)).toBeFalsy();

    const newGroupModel = new SubContractorGroupMock();
    newGroupModel.id = '3';

    expect(component.isEditing(subContractorGroupModel)).toBeFalsy();
    component.currentlyEditingSubContractorGroup = newGroupModel;

    expect(component.isEditing(newGroupModel)).toBeTruthy();
  });

  it('should call updateSubUsingLineItemData from closeout facade on aaceptEdit for v2 estimates', () => {
    component.currentlyEditingSubContractorGroup = null;
    component.isV2Estimate = true;
    expect(component.acceptEdit(subContractorGroupMock)).toBeFalsy();

    component.currentlyEditingSubContractorGroup = subContractorGroupMock;
    component.acceptEdit(subContractorGroupMock);
    expect(closeoutFacadeStub.updateSubUsingLineItemData).toHaveBeenCalled();
    expect(component.currentlyEditingSubContractorGroup).toBeNull();
  });

  it('should call closeout facade on edit accept', () => {
    component.currentlyEditingSubContractorGroup = null;
    component.isV2Estimate = false;
    expect(component.acceptEdit(subContractorGroupMock)).toBeFalsy();

    component.currentlyEditingSubContractorGroup = subContractorGroupMock;
    component.acceptEdit(subContractorGroupMock);
    expect(closeoutFacadeStub.updateSub).toHaveBeenCalled();
    expect(component.currentlyEditingSubContractorGroup).toBeNull();
  });

  it('should handle Enter/Escape keyup events', () => {
    // set up for private method
    subContractorGroupMock.name = 'test';
    component.isV2Estimate = false;
    component.currentlyEditingSubContractorGroup = subContractorGroupMock;

    const keyUpEnter = new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' });
    jest.spyOn(component, 'acceptEdit');
    document.dispatchEvent(keyUpEnter);
    expect(component.acceptEdit).toHaveBeenCalled();

    //component.currentlyEditingSubContractorGroup = subContractorGroupModel;
    const keyUpEscape = new KeyboardEvent('keyup', { bubbles: true, key: 'Escape' });
    jest.spyOn(component, 'cancelEdit');
    document.dispatchEvent(keyUpEscape);
    expect(component.cancelEdit).toHaveBeenCalled();
  });

  it('should handle mouseup', () => {
    // set up for private method
    const subContractorGroupModel = new SubContractorGroupMock();
    subContractorGroupModel.name = 'test';
    component.isV2Estimate = false;
    component.currentlyEditingSubContractorGroup = subContractorGroupModel;

    // Mock Attr to pass to the function
    var testEl = document.createAttribute('data-save');
    testEl.value = 'true';

    // Test with good value
    jest.spyOn(component, 'acceptEdit');
    component.handleMouseup(testEl);
    expect(component.acceptEdit).toHaveBeenCalled();

    const subGroupModelBad = new SubContractorGroupMock();
    subGroupModelBad.name = '';
    component.currentlyEditingSubContractorGroup = subGroupModelBad;

    // Test with bad value
    jest.spyOn(component, 'cancelEdit');
    component.handleMouseup(testEl);
    expect(component.cancelEdit).toHaveBeenCalled();
  });

  describe('subContractorGroups()', () => {
    it('should set values for subGroupState, subContractorGroupsModels, subContractorGroupDataSource', () => {
      // Arrange
      const mockContractorGroupArray: SubContractorGroup[] = [
        { ...new SubContractorGroupMock(), id: 'abc123' },
        { ...new SubContractorGroupMock(), id: 'def456' },
      ];
      const validSpy = jest.spyOn<any, any>(component, 'isSubContractorGroupEditValid').mockImplementation(() => {
        return true;
      });
      component.currentlyEditingSubContractorGroup = { ...new SubContractorGroupMock(), id: 'def456', name: 'test' };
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
    });
  });
});
