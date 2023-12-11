import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PropertyHeaderEditingToolComponent } from './property-header-editing-tool.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';

describe('PropertyHeaderEditingToolComponent', () => {
  let component: PropertyHeaderEditingToolComponent;
  let fixture: ComponentFixture<PropertyHeaderEditingToolComponent>;

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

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
      declarations: [ PropertyHeaderEditingToolComponent, DxTemplateStubDirective ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyHeaderEditingToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change the new property header', () => {
    let event = { target: { value : "Product"}};
    spyOn(component, 'newPropertyChangeEvent').and.callThrough();
    component.newPropertyChangeEvent(event);
    expect(component.newPropertyChangeEvent).toHaveBeenCalled();
  });

  it('should change the new property header', () => {
    let event = { addedItems: [{}]};
    spyOn(component, 'listSelectionChanged').and.callThrough();
    component.listSelectionChanged(event);
    expect(component.listSelectionChanged).toHaveBeenCalled();
  });

  describe('getClass', () => {
    const cases = [
      {
        status: ApprovalStatusEnum.Approved,
        expectedClass: 'property-header-approved',
      },
      {
        status: ApprovalStatusEnum.PendingApproval,
        expectedClass: 'property-header-pendingapproval',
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

  it('should open new property header popup', () => {
    spyOn(component, 'onAddNewHeader').and.callThrough();
    component.onAddNewHeader();
    expect(component.newHeaderPopupFlag).toBeTruthy();
  });

  it('should close the new property header popup', () => {
    spyOn(component, 'onAddNewPropertyHeaderValueDialogClose').and.callThrough();
    component.onAddNewPropertyHeaderValueDialogClose();
    expect(component.newHeaderPopupFlag).toBeFalsy();
  });

  describe('submit new header property', () => {
    const cases = [
      {
        name: "Product"
      },
      {
        name: "New Product Name"
      }
    ];

    cases.forEach((testData) => {
      it(`should submit new header property`, () => {
        spyOn(component, 'onSubmitNewPropertyHeaderValue').and.callThrough();
        component.newPropertyHeaderValue =  testData.name;
        component.onSubmitNewPropertyHeaderValue();
        expect(component.onSubmitNewPropertyHeaderValue).toHaveBeenCalled();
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

});
