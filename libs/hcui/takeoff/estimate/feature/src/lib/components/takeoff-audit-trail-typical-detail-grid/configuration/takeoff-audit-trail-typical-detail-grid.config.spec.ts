import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ReplaySubject } from 'rxjs';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './takeoff-audit-trail-typical-detail-grid.config';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './takeoff-audit-trail-typical-detail-grid-column-definition';
import { drawingCreated } from '@hcworkspace/shared/estimating/drawings/data-access';

describe('TakeoffAuditTrailTypicalDetailGridConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      installationType: { dataField: 'installationType', name: 'installationType' },
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      material: { dataField: 'material', name: 'material' },
      color: { dataField: 'color', name: 'color' },
      finish: { dataField: 'finish', name: 'finish' },
      wbsColumns: [
        { dataField: 'wbs1', name: 'wbs1' },
        { dataField: 'wbs2', name: 'wbs2' },
      ],
      drawing: { dataField: 'drawingId', name: 'drawing' },
      length: { dataField: length, name: 'length' },
      count: { dataField: 'count', name: 'count' },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TakeoffAuditTrailTypicalDetailGridConfig,
        { provide: TakeoffAuditTrailTypicalDetailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    });
  });

  it('should provide the right columns to TakeoffAuditTrailTypicalDetail grid', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'installationType',
      'manufacturer',
      'material',
      'color',
      'finish',
      'wbs1',
      'wbs2',
      'drawing',
      'length',
      'count',
    ];

    const config = TestBed.inject(TakeoffAuditTrailTypicalDetailGridConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });
});
