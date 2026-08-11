import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ActionsCellTemplateComponent } from './actions-cell-template.component';
import { Router } from '@angular/router';
import { StateService } from '../../../application-services/state.service';
import { UserRoleTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { of } from 'rxjs';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { StatusEnum } from '@hcworkspace/admin-assist-portal/shared/model';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="actions" caption="Actions" cellTemplate="actionsTemplate"></dxi-data-grid-column>
    <mep-actions-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-actions-cell-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      companyId: '123',
      actions: 'Edit',
      companyStatus: StatusEnum.Active,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

const sharedApiServiceMock = {
  showModal: jest.fn(),
};

const translocoServiceMock = {
  translate: jest.fn(),
};

const stateServicesStub = {
  userProfile$: of({
    userId: 123,
    emailAddress: 'john_doe@trimble.com',
    firstName: 'john',
    lastName: 'doe',
    userRoleTypes: [UserRoleTypeEnum.InternalCompanyDeveloper],
  }),
  openCreateIntegrationModal: jest.fn(),
};

describe('ActionsCellTemplate', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, ActionsCellTemplateComponent],
      providers: [
        { provide: Router, useValue: { navigate: jest.fn() } },
        { provide: StateService, useValue: stateServicesStub },
        { provide: SharedApiService, useValue: sharedApiServiceMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for ACTION cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('actions');
  }));

  it('should navigate to navigate to BranchConfig page based on isDevelopment flag', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const navigateSpyOn = jest.spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const viewBranchConfig = cellTemplate.querySelector(
      'modus-wc-menu-item[id="viewBranchConfig"]'
    ) as HTMLAnchorElement;
    viewBranchConfig.click();

    expect(navigateSpyOn).toHaveBeenCalledWith(['/', 'branch-config', '123']);
  }));

  it('should navigate to navigate To DeveloperBranchConfig page based on isDevelopment flag', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const navigateSpyOn = jest.spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const viewDeveloperBranchConfig = cellTemplate.querySelector(
      'modus-wc-menu-item[id="viewDeveloperBranchConfig"]'
    ) as HTMLAnchorElement;
    viewDeveloperBranchConfig.click();

    expect(navigateSpyOn).toHaveBeenCalledWith(['/', 'branch-config', '123'], { queryParams: { devMode: true } });
  }));

  it('should call openCreateIntegrationModal when Start Distributor Integration is clicked and the distributor is active', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const stateService = TestBed.inject(StateService);
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const startIntegration = cellTemplate.querySelector('modus-wc-menu-item[id="startNewIntegration"]') as HTMLElement;

    startIntegration.click();

    expect(stateService.openCreateIntegrationModal).toHaveBeenCalledWith(fixture.componentInstance.dataSource[0]);
  }));

  it('should call openWarningModal when Start Distributor Integration is clicked and the distributor is inactive', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.componentInstance.dataSource[0].companyStatus = StatusEnum.Inactive;

    fixture.detectChanges();
    tick(100);

    let sharedApiService = TestBed.inject(SharedApiService);
    let translocoService = TestBed.inject(TranslocoService);
    const translations: Record<string, string> = {
      'branchSearch.warningModal.title': 'Fake Title',
      'branchSearch.warningModal.message': 'Fake Message',
      'branchSearch.warningModal.closeBtn': 'Confirm',
    };

    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => translations[key] ?? key);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const startIntegration = cellTemplate.querySelector('modus-wc-menu-item[id="startNewIntegration"]') as HTMLElement;

    startIntegration.click();

    expect(sharedApiService.showModal).toHaveBeenCalledWith({
      id: 'infoModal',
      title: 'Fake Title',
      subtitle: 'Fake Message',
      primaryBtnText: 'Confirm',
      secondaryBtnText: undefined,
      useEvents: false,
      width: '475',
    });
  }));
});
