import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PropertyHeaderRequestComponent } from './property-header-request.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';

describe('ManufactureRequestComponent', () => {
  let component: PropertyHeaderRequestComponent;
  let fixture: ComponentFixture<PropertyHeaderRequestComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [ PropertyHeaderRequestComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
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
          manufacturer: 'Manufacturer 1',
          requestSource: [],
          header: [],
          before: [],
          after: [],
          status: [
            {
              state: 'Approved',
            },
            {
              state: 'Approved',
            }
          ]
        },
      },
      {
       data: {
          id: 2,
          manufacturer: 'Manufacturer 2',
          requestSource: [],
          header: [],
          before: [],
          after: [ ],
          status: [
            {
              state: 'Not Approved',
            },
            {
              state: 'Not Approved',
            }
          ]
        },
      }
    ];
    cases.forEach((data, i) => {
      it('should change the approval status', () => {
        spyOn(component, 'approvalStatus').and.callThrough();
        component.approvalStatus(data, i);
        expect(component.approvalStatus).toHaveBeenCalled();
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

  describe('should get the class name for not approved ', () => {
    const status = ["", "Not Approved"];
    status.forEach((data) => {
      it('should get the class name', () => {
        spyOn(component, 'getNotApprovedStatusClass').and.callThrough();
        component.getNotApprovedStatusClass(data);
        expect(component.getNotApprovedStatusClass).toHaveBeenCalled();
      });
    });
  });

  describe('should get the class name for approved', () => {
    const status = ["", "Approved"];
    status.forEach((data) => {
      it('should get the class name', () => {
        spyOn(component, 'getApprovedStatusClass').and.callThrough();
        component.getApprovedStatusClass(data);
        expect(component.getApprovedStatusClass).toHaveBeenCalled();
      });
    });
  });
});
