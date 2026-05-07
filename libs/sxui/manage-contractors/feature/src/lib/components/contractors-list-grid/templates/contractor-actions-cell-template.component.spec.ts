import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { ContractorActionsCellTemplateComponent } from './contractor-actions-cell-template.component';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="actions" caption="actions" cellTemplate="actionsTemplate"></dxi-data-grid-column>
    <mep-contractor-actions-cell-template></mep-contractor-actions-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      actions: '',
    },
  ];
}

describe('ContractorActionsWrapperComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
  };

  beforeEach(waitForAsync(() => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
      openUploadPopUp: () => {},
      closeUploadPopUp: () => {},
      openEditPopUp: () => {},
      closeEditPopUp: () => {},
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        DxDataGridModule, DxTemplateModule, DxTooltipModule
      ],
      declarations: [ContractorActionsCellTemplateComponent, WrapperComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display actions template', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('actions');
  }));
});

describe('ContractorActionsTemplateComponent', () => {
  const mockData = {
    branch: 'Branch Name',
    address: 'Address',
    contractorName: 'Trade Service Contract',
    user: 'Peter Smith',
    companyAddress: 'Rancho Bernard',
    status: 'Rejected',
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
  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
  };

  beforeEach(
    waitForAsync(() => {
      const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
        openAssignPopUp: () => {},
        closeAssignPopUp: () => {},
        openUploadPopUp: () => {},
        closeUploadPopUp: () => {},
        openEditPopUp: () => {},
        closeEditPopUp: () => {},
      });

      TestBed.configureTestingModule({
        declarations: [ContractorActionsCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
          { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        ],
      }).compileComponents();
    }));

  describe('onAssignClick', () => {
    it(`should open assign popup`, () => {
      const fixture = TestBed.createComponent(ContractorActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onAssignClick(mockData);
    });
  });

  describe('onUploadClick', () => {
    it(`should open upload popup`, () => {
      const fixture = TestBed.createComponent(ContractorActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onUploadClick(mockData);
    });
  });

  describe('onEditClick', () => {
    it(`should open edit popup`, () => {
      const fixture = TestBed.createComponent(ContractorActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onEditClick(mockData);
    });
  });

});
