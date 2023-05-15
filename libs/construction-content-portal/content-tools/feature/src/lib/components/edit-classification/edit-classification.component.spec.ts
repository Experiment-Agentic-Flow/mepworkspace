import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import mockData from '../../assets/json/edit-classification.json';
import { EditClassificationComponent } from './edit-classification.component';

describe('EditClassificationComponent', () => {
  let component: EditClassificationComponent;
  let fixture: ComponentFixture<EditClassificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditClassificationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditClassificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change styles of rows where isGroup is true', () => {
    let event = {
      rowType: "data",
      data: {
        isGroup: true
      },
      cellElement: {
        style: {
          cssText: "",
          borderBottom: ""
        }
      }
    }
    spyOn(component, 'cellPrepared').and.callThrough();
    component.cellPrepared(event);
    expect(component.cellPrepared).toHaveBeenCalled();
  });

  describe('edit icon visible behaviour', () => {
    const cases = [
      {
        data: { event : { row: { data: { isGroup: true } } } },
        expected: false
      },
      {
        data: { event : { row: { data: { isGroup: false } } } },
        expected: true
      }
    ]

    cases.forEach(c=>{
      it('should view/hide edit icon', () => {
        spyOn(component, 'isEditIconVisible').and.callThrough();
        const result = component.isEditIconVisible(c.data.event);
        expect(result).toEqual(c.expected);
      });
    });
  });

  describe('getClass', () => {
    const cases = [
      {
        status: ApprovalStatusEnum.Approved,
        expectedClass: 'edit-classification-approved',
      },
      {
        status: ApprovalStatusEnum.PendingApproval,
        expectedClass: 'edit-classification-pendingapproval',
      }
    ];

    cases.forEach((testData) => {
      it(`should get the correct class for status ${testData.status}`, () => {
        spyOn(component, 'getStatusColorClass').and.callThrough();
        const result = component.getStatusColorClass(testData.status);

        expect(result).toEqual(testData.expectedClass);
      });
    });
  });

  it('should opens the move request popup', () => {
    let event = {
      data: {
        name: "Boxes"
      }
    }
    spyOn(component, 'onMoveRequest').and.callThrough();
    component.onMoveRequest(event);
    expect(component.moveRequestPopupFlag).toBeTruthy();
  });

  it('should close the move request popup', () => {
    spyOn(component, 'onMoveRequestDialogClose').and.callThrough();
    component.onMoveRequestDialogClose();
    expect(component.moveRequestPopupFlag).toBeFalsy();
  });

  it('should submit the new popup request', () => {
    spyOn(component, 'onSubmitMoveRequest').and.callThrough();
    component.onSubmitMoveRequest();
    expect(component.onSubmitMoveRequest).toHaveBeenCalled();
  });

  it('should open the popup for new group request', () => {
    let event = {
      data: {
        name: "Add New Property Type",
        type: "Property Type"
      }
    }
    spyOn(component, 'onAddNewGroup').and.callThrough();
    component.onAddNewGroup(event);
    expect(component.addNewPopupFlag).toBeTruthy();
  });

  it('should submit the new group request', () => {
    component.newGroupObj = {
      id: 23,
      headId: 22,
      name: "Property Group",
      isGroup: false,
      type: "Property Group",
      count: "",
      status: ApprovalStatusEnum.PendingApproval
    }
    component.editClassificationDataSource = mockData;
    spyOn(component, 'onSubmitAddNewRequest').and.callThrough();
    component.onSubmitAddNewRequest();
    expect(component.onSubmitAddNewRequest).toHaveBeenCalled();
    expect(component.addNewPopupFlag).toBeFalsy();
  });

  it('should open the popup for new group request', () => {
    spyOn(component, 'onaddNewDialogClose').and.callThrough();
    component.onaddNewDialogClose();
    expect(component.addNewPopupFlag).toBeFalsy();
  });
});
