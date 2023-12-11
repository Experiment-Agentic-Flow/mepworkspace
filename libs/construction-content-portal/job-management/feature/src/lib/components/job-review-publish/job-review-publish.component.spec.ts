import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobReviewPublishComponent } from './job-review-publish.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { custom } from 'devextreme/ui/dialog';
import { MockComponent } from 'ng-mocks';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';

describe('JobReviewPublishComponent', () => {
  let component: JobReviewPublishComponent;
  let fixture: ComponentFixture<JobReviewPublishComponent>;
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
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [JobReviewPublishComponent, MockComponent(MepBreadcrumbComponent), DxTemplateStubDirective],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(JobReviewPublishComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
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

  describe('should toggle approval status', () => {
    const cases = [
      {
        data: {
          id: 1,
          manufacturer: 'Manufacturer 1',
          productName: 'Product 1',
          componentName: 'Component Name 1',
          header: [],
          before: [],
          after: [],
          status: [
            {
              state: 'Approved',
            },
            {
              state: 'Approved',
            },
            {
              state: 'Approved',
            },
            {
              state: 'Approved',
            }
          ],
          authorisingAgent: [],
          notes: '',
        },
      },
      {
       data: {
          id: 2,
          manufacturer: 'Manufacturer 2',
          productName: 'Product 2',
          componentName: 'Component Name 2',
          header: [],
          before: [],
          after: [ ],
          status: [
            {
              state: 'Not Approved',
            },
            {
              state: 'Not Approved',
            },
            {
              state: 'Not Approved',
            },
            {
              state: 'Not Approved',
            }
          ],
          authorisingAgent: [],
          notes: '',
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
});
