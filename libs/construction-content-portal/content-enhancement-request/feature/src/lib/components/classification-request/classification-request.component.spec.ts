import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ClassificationRequestComponent } from './classification-request.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { Component, Input } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';

@Component({ selector: 'modus-tabs', template: '' })
  export class ModusTabsComponentStub {
  @Input() tabs: any[];
}

describe('ClassificationRequestComponent', () => {
  let component: ClassificationRequestComponent;
  let fixture: ComponentFixture<ClassificationRequestComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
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
      declarations: [ ClassificationRequestComponent, ModusTabsComponentStub ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClassificationRequestComponent);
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
          status: 'Approved',
        },
        expected: 'Not Approved',
      },
      {
        data: {
          id: 2,
          status:  'Not Approved',
        },
        expected: 'Approved',
      }
    ];
    cases.forEach((val) => {
      it('should change the approval status', () => {
        spyOn(component, 'approvalStatus').and.callThrough();
        component.approvalStatus(val);
        expect(val.data.status).toEqual(val.expected);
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

  describe('should get the class name for product before', () => {
    const status: any = [
      {
        value: "",
        expected: "beforeDiv"
      },
      {
        value: "Approved",
        expected: ""
      }
    ]
    status.forEach((data) => {
      it('should get the class name column', () => {
        spyOn(component, 'getProductBeforeClass').and.callThrough();
        const result = component.getProductBeforeClass(data.value);
        expect(result).toEqual(data.expected);
      });
    });
  });

  describe('should get the class name for product After', () => {
    const status: any = [
      {
        value: "",
        expected: "afterDiv"
      },
      {
        value: "Approved",
        expected: ""
      }
    ]
    status.forEach((data) => {
      it('should get the class name column', () => {
        spyOn(component, 'getProductAfterClass').and.callThrough();
        const result = component.getProductAfterClass(data.value);
        expect(result).toEqual(data.expected);
      });
    });
  });

  describe('should get the class name for parent before', () => {
    const status: any = [
      {
        value: "",
        expected: ""
      },
      {
        value: "Approved",
        expected: "beforeDiv"
      }
    ]
    status.forEach((data) => {
      it('should get the class name column', () => {
        spyOn(component, 'getParentBeforeClass').and.callThrough();
        const result = component.getParentBeforeClass(data.value);
        expect(result).toEqual(data.expected);
      });
    });
  });

  describe('should get the class name for parent After', () => {
    const status: any = [
      {
        value: "",
        expected: ""
      },
      {
        value: "Approved",
        expected: "afterDiv"
      }
    ]
    status.forEach((data) => {
      it('should get the class name column', () => {
        spyOn(component, 'getParentAfterClass').and.callThrough();
        const result = component.getParentAfterClass(data.value);
        expect(result).toEqual(data.expected);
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

  describe('should get the active tab value', () => {
    const status: any = [
      {
        detail: "Component Group",
      },
      {
        detail: "Product Class",
      },
      {
        detail: "Product Type",
      }
    ]
    status.forEach((data) => {
      it('should get the active tab value', () => {
        spyOn(component, 'onTabChange').and.callThrough();
        component.onTabChange(data);
        expect(component.activeTab).toEqual(data.detail);
      });
    });
  });
});
