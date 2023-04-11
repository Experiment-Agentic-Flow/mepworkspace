import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContractorHeaderCustomCellTemplateComponent } from './contractor-header-custom-cell-template';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" headerCellTemplate="headerCustomCellTemplate"></dxi-column>
    <mep-contractor-header-custom-cell-template></mep-contractor-header-custom-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      id: 1,
      branch: 'TSC',
      address: 'San Diego CA9',
      contractorName: 'TSC JOSLIN',
      user: 'Kelly Test',
      companyAddress: 'San Diego CA',
      status: 'Approved',
      statusDate: '2013-04-30T02:15:12.356Z',
      priceColumn: 'Price 2',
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
          userName: 'User Name',
          notificationFlag: false,
          attachmentFlag: false,
          id: 1,
          imageSrc: '/assets/images/profile.svg',
        },
      ],
    },
  ];

  dataField = '';
  caption = '';
}

describe('HeaderCustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'branch',
      caption: 'Branch',
      expectField: 'branchHeader',
    },
    {
      dataField: 'address',
      caption: 'Address',
      expectField: 'addressHeader',
    },
    {
      dataField: 'contractorName',
      caption: 'Name',
      expectField: 'contractorNameHeader',
    },
    {
      dataField: 'user',
      caption: 'User',
      expectField: 'userHeader',
    },
    {
      dataField: 'companyAddress',
      caption: 'Address',
      expectField: 'companyAddressHeader',
    },
    {
      dataField: 'status',
      caption: 'Status',
      expectField: 'statusHeader',
    },
    {
      dataField: 'statusDate',
      caption: 'Status Date',
      expectField: 'statusDateHeader',
    },
    {
      dataField: 'priceColumn',
      caption: 'Price Column',
      expectField: 'priceColumnHeader',
    },
    {
      dataField: 'actions',
      caption: 'Actions',
      expectField: 'actionsHeader',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ContractorHeaderCustomCellTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
