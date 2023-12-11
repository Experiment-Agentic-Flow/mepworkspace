import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PropertyValueEditingToolComponent } from './property-value-editing-tool.component';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import { DxButtonModule, DxListModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PropertyValueEditingToolComponent', () => {
  let component: PropertyValueEditingToolComponent;
  let fixture: ComponentFixture<PropertyValueEditingToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxListModule,
        DxButtonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [ PropertyValueEditingToolComponent ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyValueEditingToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change the new property value', () => {
    let event = { target: { value : "Product"}};
    spyOn(component, 'newPropertyChangeEvent').and.callThrough();
    component.newPropertyChangeEvent(event);
    expect(component.newPropertyChangeEvent).toHaveBeenCalled();
  });

  it('should change the new property Description', () => {
    let event = { target: { value : "Product"}};
    spyOn(component, 'newPropertyDescriptionChangeEvent').and.callThrough();
    component.newPropertyDescriptionChangeEvent(event);
    expect(component.newPropertyDescriptionChangeEvent).toHaveBeenCalled();
  });

  it('should change the new property value', () => {
    let event = { addedItems: [{}]};
    spyOn(component, 'listSelectionChanged').and.callThrough();
    component.listSelectionChanged(event);
    expect(component.listSelectionChanged).toHaveBeenCalled();
  });

  describe('getClass', () => {
    const cases = [
      {
        status: ApprovalStatusEnum.Approved,
        expectedClass: 'property-value-approved',
      },
      {
        status: ApprovalStatusEnum.PendingApproval,
        expectedClass: 'property-value-pendingapproval',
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

  it('should change status when cell is edited', () => {
    let event = {
      data: {
        changes : [
         { key: { status : ApprovalStatusEnum.PendingApproval} }
        ]
      }
    };
    spyOn(component, 'onEditCellValue').and.callThrough();
    component.onEditCellValue(event.data);
    expect(component.onEditCellValue).toHaveBeenCalled();
  });

  describe('submit new prooerty values', () => {
    const cases = [
      {
        name: "Material"
      },
      {
        name: "New Material Name"
      }
    ];

    cases.forEach((testData) => {
      it(`should submit new value property`, () => {
        spyOn(component, 'onSubmitNewPropertyValue').and.callThrough();
        component.newPropertyValue =  testData.name;
        component.onSubmitNewPropertyValue();
        expect(component.onSubmitNewPropertyValue).toHaveBeenCalled();
      });
    });
  });

  it('should open new property value popup', () => {
    spyOn(component, 'onAddNewValue').and.callThrough();
    component.onAddNewValue();
    expect(component.newValuePopupFlag).toBeTruthy();
  });

  it('should close the new property value popup', () => {
    spyOn(component, 'onAddNewPropertyValueDialogClose').and.callThrough();
    component.onAddNewPropertyValueDialogClose();
    expect(component.newValuePopupFlag).toBeFalsy();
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

});
