import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DimensionsGridColumnDefinition } from './dimensions-grid-column-definition';
import { DimensionsGridConfig } from './dimensions-grid-config';

describe('DimensionsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DimensionsGridConfig,
        DimensionsGridColumnDefinition, //Remove also transloco if this is mocked
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getGridOptions', () => {
    it('should provide the right columns to the grid', () => {
      const dataFields = ['dimension', 'gauges'];
      const config = TestBed.inject(DimensionsGridConfig);
      const shape = 'Round';

      expect(config.getGridOptions(shape).columns.length).toEqual(dataFields.length);
      dataFields.forEach((dataField, index) => {
        expect(config.getGridOptions(shape).columns[index].dataField).toEqual(dataField);
      });
    });
  });
});
