import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';
import { GaugesGridConfig } from './gauges-grid-config';

describe('GaugesGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule], //TODO test fails if this is not provided, but why?
      providers: [
        GaugesGridConfig,
        GaugesGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getGridOptions', () => {
    it('should provide the right columns to the grid', () => {
      const dataFields = ['gaugeNumber', 'weight', 'cost'];
      const config = TestBed.inject(GaugesGridConfig);
  
      expect(config.getGridOptions().columns.length).toEqual(dataFields.length);
      dataFields.forEach((dataField, index) => {
        expect(config.getGridOptions().columns[index].dataField).toEqual(dataField);
      });
    });
  });
});
