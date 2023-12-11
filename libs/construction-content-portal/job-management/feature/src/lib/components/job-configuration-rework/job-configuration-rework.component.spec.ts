import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { JobConfigurationReworkComponent } from './job-configuration-rework.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { JobManagamentTabs } from '@hcworkspace/construction-content-portal/job-management/model';
import { custom } from 'devextreme/ui/dialog';
import { Component, Input } from '@angular/core';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

@Component({ selector: 'modus-tabs', template: '' })
  export class ModusTabsComponentStub {
  @Input() tabs: any[];
}

describe('JobConfigurationReworkComponent', () => {
  let component: JobConfigurationReworkComponent;
  let fixture: ComponentFixture<JobConfigurationReworkComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewHeaderDialog: () => {},
      handleAddNewPropertyDialog: () => {}
    });

    TestBed.configureTestingModule({
      imports: [
        DxButtonModule,
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        DxPopupModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [JobConfigurationReworkComponent, ModusTabsComponentStub, MockComponent(MepBreadcrumbComponent)],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(JobConfigurationReworkComponent);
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

  it('should open add new header dialog', () => {
    spyOn(component, 'onAddNewHeaderDialogOpen').and.callThrough();
    component.onAddNewHeaderDialogOpen();
    expect(component.onAddNewHeaderDialogOpen).toHaveBeenCalled();
  });

  it('should return re-submit button flag', () => {
    spyOn(component, 'receiveApprovalStatusValue').and.callThrough();
    component.receiveApprovalStatusValue();
    expect(component.receiveApprovalStatusValue).toHaveBeenCalled();
  });

  it('should set the selected tab when a tab is clicked', () => {
    component.activeTab = JobManagamentTabs.JobConfigurationRework;
    fixture.detectChanges();

    const tabSelected = { detail: "Header Mapping and Business Rule Rework" };
    component.onTabChange(tabSelected);
    fixture.detectChanges();
    component.onTabChange(tabSelected);

    expect(component.activeTab).toEqual("Header Mapping and Business Rule Rework");
  });

  it('close add new header dialog', () => {
    spyOn(component, 'onAddNewHeaderDialogClose').and.callThrough();
    component.onAddNewHeaderDialogClose();
    expect(component.onAddNewHeaderDialogClose).toHaveBeenCalled();
  });

  it('close add new property dialog', () => {
    spyOn(component, 'onAddNewPropertyDialogClose').and.callThrough();
    component.onAddNewPropertyDialogClose();
    expect(component.onAddNewPropertyDialogClose).toHaveBeenCalled();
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
