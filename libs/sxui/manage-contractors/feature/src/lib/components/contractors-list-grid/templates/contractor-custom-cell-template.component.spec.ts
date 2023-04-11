import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContractorCustomCellTemplateComponent } from './contractor-custom-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="customCellTemplate"></dxi-column>
    <mep-contractor-custom-cell-template></mep-contractor-custom-cell-template>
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

describe('CustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'branch',
      caption: 'Branch',
      expectField: 'branch',
      expectedText: 'TSC',
      expectedRow: '0',
    },
    {
      dataField: 'address',
      caption: 'Address',
      expectField: 'address',
      expectedText: 'San Diego CA9',
      expectedRow: '0',
    },
    {
      dataField: 'contractorName',
      caption: 'Name',
      expectField: 'contractorName',
      expectedText: 'TSC JOSLIN',
      expectedRow: '0',
    },
    {
      dataField: 'user',
      caption: 'User',
      expectField: 'user',
      expectedText: 'Kelly Test',
      expectedRow: '0',
    },
    {
      dataField: 'companyAddress',
      caption: 'Address',
      expectField: 'companyAddress',
      expectedText: 'San Diego CA',
      expectedRow: '0',
    },
    {
      dataField: 'priceColumn',
      caption: 'Price Column',
      expectField: 'priceColumn',
      expectedText: 'Price 2',
      expectedRow: '0',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ContractorCustomCellTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display data-test-row and data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual(testData.expectedRow);
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
