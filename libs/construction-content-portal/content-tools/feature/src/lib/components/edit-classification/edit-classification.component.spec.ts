import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import mockData from '../../assets/json/edit-classification.json';
import { EditClassificationComponent } from './edit-classification.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('EditClassificationComponent', () => {
  let component: EditClassificationComponent;
  let fixture: ComponentFixture<EditClassificationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [ EditClassificationComponent ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditClassificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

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

  describe('edit icon disable behaviour', () => {
    const cases = [
      {
        data: { event : { row: { data: { status: ApprovalStatusEnum.PendingApproval } } } },
        expected: true
      },
      {
        data: { event : { row: { data: { status: ApprovalStatusEnum.Approved } } } },
        expected: false
      }
    ]

    cases.forEach(c=>{
      it('should view/hide edit icon', () => {
        spyOn(component, 'isEditIconDisabled').and.callThrough();
        const result = component.isEditIconDisabled(c.data.event);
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

  describe('on move request', () => {
    const cases = [
      {
        event: {
          data: {
            id: 23,
            headId: 22,
            name: "Product Class",
            isGroup: false,
            type: "Product Class",
            count: "",
            status: ApprovalStatusEnum.PendingApproval
          }
        },
        moveItems: [{"id": 1, name: "Box"}]
      },
      {
        event: {
          data: {
            id: 23,
            headId: 22,
            name: "Product Group",
            isGroup: false,
            type: "Product Group",
            count: "",
            status: ApprovalStatusEnum.PendingApproval
          }
        },
        moveItems: [{"id": 2, name: "Cabinets"}]
      }
    ]
    cases.forEach(data=>{
      it('should opens the move request popup ans assign corresponding data', () => {
        component.selectedRow = data.event;
        component.moveToItems = data.moveItems;
        spyOn(component, 'onMoveRequest').and.callThrough();
        component.onMoveRequest();
        expect(component.moveRequestPopupFlag).toBeTruthy();
      });
    })
  })

  it('should close the move request popup', () => {
    spyOn(component, 'onMoveRequestDialogClose').and.callThrough();
    component.onMoveRequestDialogClose();
    expect(component.moveRequestPopupFlag).toBeFalsy();
  });

  it('should submit the new popup request', () => {
    component.editClassificationDataSource = mockData;
    component.selectedMoveTo = "Accessories";
    component.newGroupObj = {
      id: 1,
      headId: 0,
      name: "Product Group",
      isGroup: false,
      type: "Product Group",
      count: "4",
      status: ApprovalStatusEnum.MoveApprovalPending
    }
    component.treeList = <any>{
      instance: {
        refresh() {},
      },
    };
    spyOn(component, 'onSubmitMoveRequest').and.callThrough();
    component.onSubmitMoveRequest();
    expect(component.onSubmitMoveRequest).toHaveBeenCalled();
    expect(component.moveRequestPopupFlag).toBeFalsy();
  });

  it('should open the popup for new group request', () => {
    let event = {
      data: {
        name: "Add New Property Type",
        type: "Property Type"
      }
    }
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

  it('should change status when cell is edited', () => {
    let event = {
      data: {
        changes : [
         { data: { status : ApprovalStatusEnum.PendingApproval} }
        ]
      }
    };
    spyOn(component, 'onEditCellValue').and.callThrough();
    component.onEditCellValue(event.data);
    expect(component.onEditCellValue).toHaveBeenCalled();
  });

  it(`should call moreItemsClick method`, () => {
    let data = {
        id: 23,
        headId: 22,
        name: "Product Class",
        isGroup: false,
        type: "Product Class",
        count: "4",
        status: ApprovalStatusEnum.PendingApproval
    }
    spyOn(component, 'onMoreItemsClick').and.callThrough();
    component.onMoreItemsClick(data);
    expect(component.onMoreItemsClick).toHaveBeenCalled();
  });

});
