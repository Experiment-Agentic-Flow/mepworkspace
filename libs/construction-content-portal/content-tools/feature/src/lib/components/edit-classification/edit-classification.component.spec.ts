import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import mockData from '../../assets/json/edit-classification.json';
import { EditClassificationComponent } from './edit-classification.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('EditClassificationComponent', () => {
  let component: EditClassificationComponent;
  let fixture: ComponentFixture<EditClassificationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [ EditClassificationComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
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

  describe('canDeactivate Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Yes / No', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.canDeactivate();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[0].elementAttr).toEqual({ class: 'modal-blue-button' });
        expect(dialogButtons[1].onClick(null)).toBeTruthy();

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.canDeactivate).toBeTruthy();
      });
    });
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
