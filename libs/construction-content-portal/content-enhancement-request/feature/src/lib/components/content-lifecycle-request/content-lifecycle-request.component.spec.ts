import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentLifecycleRequestComponent } from './content-lifecycle-request.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';

describe('ContentLifecycleRequestComponent', () => {
  let component: ContentLifecycleRequestComponent;
  let fixture: ComponentFixture<ContentLifecycleRequestComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [ContentLifecycleRequestComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(ContentLifecycleRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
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

  describe('should get the class name for before and after', () => {
    const status: any = [
      {
        value: "-",
        expected: "empty-cell"
      },
      {
        value: "ON",
        expected: "cell-color"
      },
      {
        value: "OFF",
        expected: "cell-color"
      }
    ]
    status.forEach((data) => {
      it('should get the class name', () => {
        spyOn(component, 'getBeforeAfterClass').and.callThrough();
        const result = component.getBeforeAfterClass(data.value);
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

});
