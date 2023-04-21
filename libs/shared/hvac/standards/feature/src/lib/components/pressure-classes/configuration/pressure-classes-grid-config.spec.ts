import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PressureClassesGridColumnDefinition } from './pressure-classes-grid-column-definition';
import { PressureClassesGridConfig } from './pressure-classes-grid-config';

describe('PressureClassesGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        PressureClassesGridConfig,
        PressureClassesGridColumnDefinition, //Remove also transloco if this is mocked
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getGridOptions', () => {
    it('should provide the right columns to the grid', () => {
      const dataFields = ['gaugeNumber', 'weight', 'cost'];
      const config = TestBed.inject(PressureClassesGridConfig);
  
      expect(config.getGridOptions().columns.length).toEqual(dataFields.length);
      dataFields.forEach((dataField, index) => {
        expect(config.getGridOptions().columns[index].dataField).toEqual(dataField);
      });
    });
  });
});
