import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { QuotesAndOrdersDateCellTemplateComponent } from './quotes-and-orders-date-cell-template.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      [dataField]="dataField"
      [caption]="caption"
      cellTemplate="dateTemplate"
    ></dxi-data-grid-column>
    <mep-quotes-and-orders-date-cell-template></mep-quotes-and-orders-date-cell-template>
  </dx-data-grid>`,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      requestId: 'SX 761',
      requestType: 'Order',
      distributorBranch: 'Distributor Branch 1',
      contractor: 'Trade Service Distributor-1',
      needByDate: '2020-04-30T02:15:12.356Z',
      shipTo: '15092 Avenue',
      lineCount: '20',
      totalCost: '$3463.75',
      submittedOn: '2020-05-30T02:15:12.356Z',
      submittedBy: 'Melisa Glundberg',
      status: 'Approved',
    },
  ];
  dataField = '';
  caption = '';
}

describe('DateTemplateComponent', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const columnMockData = [
    {
      dataField: 'needByDate',
      caption: 'Need By Date',
      expectedText: '4/30/2020',
      expectedRow: '0',
      expectField: 'needByDate',
    },
    {
      dataField: 'submittedOn',
      caption: 'Submitted On',
      expectedText: '5/30/2020',
      expectedRow: '0',
      expectField: 'submittedOn',
    },
  ];
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [QuotesAndOrdersDateCellTemplateComponent, WrapperComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display text, data-test-row and data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      component.caption = testData.caption;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerText).toEqual(testData.expectedText);
      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual(testData.expectedRow);
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
