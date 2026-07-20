import { TestBed } from '@angular/core/testing';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailAssemblyDetailGridConfig } from './takeoff-audit-trail-assembly-detail-grid.config';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';

describe('TakeoffAuditTrailAssemblyDetailGridConfig', () => {
  beforeEach(() => {
    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      installationType: { dataField: 'installationType', name: 'installationType' },
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      material: { dataField: 'material', name: 'material' },
      color: { dataField: 'color', name: 'color' },
      finish: { dataField: 'finish', name: 'finish' },
      length: { dataField: length, name: 'length' },
      count: { dataField: 'count', name: 'count' },
      source: { dataField: 'catalog', name: 'source' },
      quotedItem: { dataField: 'quotedItem', name: 'quotedItem' },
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
        TakeoffAuditTrailAssemblyDetailGridConfig,
        { provide: TakeoffAuditTrailAssemblyDetailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    });
  });

  it('should provide the right columns to TakeoffAuditTrailAssemblyDetail grid for AssemblyCategory.Assembly', () => {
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

    expect(config.getGridOptions(AssemblyCategory.Assembly).columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.getGridOptions(AssemblyCategory.Assembly).columns[index].name).toEqual(name);
    });
  });

  it('should provide the right columns to TakeoffAuditTrailAssemblyDetail grid for AssemblyCategory.Designation', () => {
    const columnNames = [
      'quotedItem',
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

    expect(config.getGridOptions(AssemblyCategory.Designation).columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.getGridOptions(AssemblyCategory.Designation).columns[index].name).toEqual(name);
    });
  });
});
