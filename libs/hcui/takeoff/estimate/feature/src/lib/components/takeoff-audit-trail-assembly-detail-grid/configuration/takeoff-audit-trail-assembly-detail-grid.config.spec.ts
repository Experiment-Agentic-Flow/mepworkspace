import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { TakeoffAuditTrailAssemblyDetailGridConfig } from './takeoff-audit-trail-assembly-detail-grid.config';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';

describe('TakeoffAuditTrailAssemblyDetailGridConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      installationType: { dataField: 'installationType', name: 'installationType'},
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      material: { dataField: 'material', name: 'material'},
      color: { dataField: 'color', name: 'color'},
      finish: { dataField: 'finish', name: 'finish'},
      length: { dataField: length, name: 'length' },
      count: { dataField: 'count', name: 'count' },
      source: {dataField: 'catalog', name: 'source'},       
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        TakeoffAuditTrailAssemblyDetailGridConfig,
        { provide: TakeoffAuditTrailAssemblyDetailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    });
  });

  it('should provide the right columns to TakeoffAuditTrailAssemblyDetail grid', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'installationType',
      'manufacturer',
      'material',
      'color',
      'finish',
      'length',
      'count',
      'source',
    ];

    const config = TestBed.inject(TakeoffAuditTrailAssemblyDetailGridConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

 

   
});
