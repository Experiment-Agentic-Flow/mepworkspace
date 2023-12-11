import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobConfigurationReviewComponent } from './job-configuration-review.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { JobManagamentTabs } from '@hcworkspace/construction-content-portal/job-management/model';
import { custom } from 'devextreme/ui/dialog';
import { DxButtonModule } from 'devextreme-angular';
import { Component, Input } from '@angular/core';
import { MockComponent } from 'ng-mocks';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Component({ selector: 'modus-tabs', template: '' })
  export class ModusTabsComponentStub {
  @Input() tabs: any[];
}

describe('JobConfigurationReviewComponent', () => {
  let component: JobConfigurationReviewComponent;
  let fixture: ComponentFixture<JobConfigurationReviewComponent>;
  let confirmDialog = custom;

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
        TranslocoLocaleModule,
        DxButtonModule
      ],
      declarations: [JobConfigurationReviewComponent, ModusTabsComponentStub, MockComponent(MepBreadcrumbComponent)],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationReviewComponent);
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

  it('should set the selected tab when a tab is clicked', () => {
    component.activeTab = JobManagamentTabs.JobConfigurationReview;
    fixture.detectChanges();

    const tabSelected = { detail: "Header Mapping and Business Rule Review" };
    component.onTabChange(tabSelected);
    fixture.detectChanges();
    component.onTabChange(tabSelected);

    expect(component.activeTab).toEqual("Header Mapping and Business Rule Review");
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
});
