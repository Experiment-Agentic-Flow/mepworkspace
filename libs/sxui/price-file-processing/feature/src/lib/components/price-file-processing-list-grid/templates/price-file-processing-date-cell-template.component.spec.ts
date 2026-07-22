import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { PriceFileProcessingDateCellTemplateComponent } from './price-file-processing-date-cell-template.component';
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
    <mep-price-file-processing-date-cell-template></mep-price-file-processing-date-cell-template>
  </dx-data-grid>`,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      id: '01',
      processedOn: '2020-04-30T02:15:12.356Z',
      distributorBranch: 'Distributor Branch 1',
      fileName: 'file1.jpg',
      source: 'Manual',
      totalItems: 2,
      processedItems: 5,
      processedPercentage: 0,
      status: 'Failed',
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
      dataField: 'processedOn',
      caption: 'Processed On',
      expectedText: '4/30/2020',
      expectedRow: '0',
      expectField: 'processedOn',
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
      declarations: [PriceFileProcessingDateCellTemplateComponent, WrapperComponent],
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
