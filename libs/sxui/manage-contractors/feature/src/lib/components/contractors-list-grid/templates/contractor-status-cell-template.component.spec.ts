import { Component, CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { ContractorStatusCellTemplateComponent } from './contractor-status-cell-template.component';
import { RelationshipStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';
import { FormsModule } from '@angular/forms';
import { of, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `
    <dx-data-grid id="gridContainer" [dataSource]="dataSource">
      <dxi-data-grid-column dataField="status" caption="status" cellTemplate="statusTemplate"></dxi-data-grid-column>
      <mep-contractor-status-cell-template></mep-contractor-status-cell-template>
    </dx-data-grid>
  `,
  standalone: false,
})
class WrapperComponent {
  statusList = RelationshipStatusEnum;
  dataSource = [
    {
      status: RelationshipStatusEnum.Pending,
    },
  ];
}

describe('ContractorStatusCellTemplateComponent', () => {
  const manageContractorsFacadeStub = {
    isUpdatedRelationshipDetailsSuccess$: of(),
    isUpdatedRelationshipDetailsFailure$: of(),
    updateRelationshipDetails: () => {},
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        FormsModule,
        NgSelectModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [ContractorStatusCellTemplateComponent, WrapperComponent],
      providers: [
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display status template', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('status');
  }));

  it('should have the Pending CSS class applied', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('ng-select') as HTMLDivElement;
    expect(cellTemplate.classList.contains('pending')).toBeTruthy();
  }));
});

describe('ContractorStatusCellTemplateComponent', () => {
  let component: ContractorStatusCellTemplateComponent;
  let fixture: ComponentFixture<ContractorStatusCellTemplateComponent>;

  const mockData = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: RelationshipStatusEnum.Approved,
    statusDate: '2012-04-30T02:15:12.356Z',
    priceColumn: 'Test YE',
    requestedDate: '2012-04-30T02:15:12.356Z',
    companyCode: 5535,
    accountNumber: 83473873334,
    contractorEmail: 'hwagnertsc@mail.com',
    contractorPhone: '9843843344',
    phone: '(608) 698-9077',
    companyName: 'Trade Service',
    contactPerson: 'Hunter Wagner',
    supplierCompanyName: 'Innominds Distributor 1',
    users: [
      {
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      },
    ],
  };

  @Directive({
    selector: '[dxTemplate]',
    standalone: false,
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    const manageContractorsFacadeStub = {
      isUpdatedRelationshipDetailsSuccess$: of(),
      isUpdatedRelationshipDetailsFailure$: of(),
      updateRelationshipDetails: () => {},
    };
    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ContractorStatusCellTemplateComponent, DxTemplateStubDirective],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        DxTemplateHost,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContractorStatusCellTemplateComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  describe('isUpdatedRelationshipDetailsSuccess$', () => {
    it('should show success toast', fakeAsync(() => {
      let isUpdatedRelationshipDetailsSuccess$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdatedRelationshipDetailsSuccess$ =
        isUpdatedRelationshipDetailsSuccess$.asObservable();

      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');

      component.ngOnInit();
      component.updateRelationshipStatus(mockData);
      isUpdatedRelationshipDetailsSuccess$.next(true);
      tick();

      expect(toastService.success).toHaveBeenCalledWith('distributorManagement.updateRelationshipSuccess', null, 2000);
    }));
  });

  describe('isUpdatedRelationshipDetailsFailure$', () => {
    it('should error toast and set initial status', fakeAsync(() => {
      let isUpdatedRelationshipDetailsFailure$: Subject<any> = new Subject<any>();

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.isUpdatedRelationshipDetailsFailure$ =
        isUpdatedRelationshipDetailsFailure$.asObservable();

      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      component.contractorData = mockData;
      component.initialStatus = RelationshipStatusEnum.Rejected;
      component.ngOnInit();
      component.updateRelationshipStatus(mockData);
      isUpdatedRelationshipDetailsFailure$.next(true);
      tick();

      expect(toastService.error).toHaveBeenCalledWith('distributorManagement.updateRelationshipFailure', null, 2000);
      expect(component.initialStatus).toEqual(mockData.status);
    }));
  });

  describe('onCellClick', () => {
    it('should set initial data on cell click', () => {
      component.onCellClick(mockData);

      expect(component.initialStatus).toEqual(mockData.status);
      expect(component.contractorData).toEqual(mockData);
    });
  });
});
