import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PropertyHeaderRequestComponent } from './property-header-request.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { Directive, Input, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PropertyHeaderRequestComponent', () => {
  let component: PropertyHeaderRequestComponent;
  let fixture: ComponentFixture<PropertyHeaderRequestComponent>;
  let confirmDialog = custom;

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
      declarations: [ PropertyHeaderRequestComponent, DxTemplateStubDirective ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyHeaderRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should toggle approval status', () => {
    const cases = [
      {
        data: {
          id: 1,
          status: [
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            }
          ],
        },
        expected: 'Approved',
        status: 'Approved'
      },
      {
        data: {
          id: 2,
          status: [
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            }
          ],
        },
        expected: 'Not Approved',
        status: 'Not Approved'
      },
      {
        data: {
          id: 3,
          status: [
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            },
            {
              state: 'Pending Approval'
            }
          ],
        },
        expected: 'Pending Approval',
        status: 'Pending Approval'
      },
      {
        data: {
          id: 4,
          status: [
            {
              state: 'Approved'
            },
            {
              state: 'Approved'
            },
            {
              state: 'Approved'
            },
            {
              state: 'Approved'
            },
            {
              state: 'Approved'
            }
          ],
        },
        expected: 'Not Approved',
        status: 'Not Approved'
      },
      {
        data: {
          id: 5,
          status:  [
            {
              state: 'Not Approved'
            },
            {
              state: 'Not Approved'
            },
            {
              state: 'Not Approved'
            },
            {
              state: 'Not Approved'
            },
            {
              state: 'Not Approved'
            }
          ],
        },
        expected: 'Approved',
        status: 'Approved'
      }
    ];
    cases.forEach((val, i) => {
      it('should change the approval status', () => {
        spyOn(component, 'approvalStatus').and.callThrough();
        component.approvalStatus(val, i, val.status);
        expect(val.data.status[i].state).toEqual(val.expected);
      });
    });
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

  describe('should get the class name not approved status', () => {
    const status: any = [
      {
        value: "",
        expected: "close-icon"
      },
      {
        value: "Not Approved",
        expected: "close-icon-reject"
      }
    ]
    status.forEach((data) => {
      it('should get the class name column', () => {
        spyOn(component, 'getNotApprovedStatusClass').and.callThrough();
        const result = component.getNotApprovedStatusClass(data.value);
        expect(result).toEqual(data.expected);
      });
    });
  });

  describe('should get the class name approved status', () => {
    const status: any = [
      {
        value: "",
        expected: "check-icon"
      },
      {
        value: "Approved",
        expected: "check-icon-approve"
      }
    ]
    status.forEach((data) => {
      it('should get the class name column', () => {
        spyOn(component, 'getApprovedStatusClass').and.callThrough();
        const result = component.getApprovedStatusClass(data.value);
        expect(result).toEqual(data.expected);
      });
    });
  });
});
