import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig } from './takeoff-item-grid-config';

describe('TakeoffItemGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffItemGridConfig,
        TakeoffItemGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = ['itemDescription', 'itemType', 'length', 'count', 'width', 'height', 'netVolume', 'grossVolume', 'bottomSurfacingArea'];
    const config = TestBed.inject(TakeoffItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
