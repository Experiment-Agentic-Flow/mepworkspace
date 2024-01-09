import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DimensionsGridColumnDefinition } from './dimensions-grid-column-definition';
import { DimensionsGridConfig } from './dimensions-grid-config';
import { UnitConversionService } from '../../../services/unit-conversion.service';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => { }),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('DimensionsGridConfig', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    getDisplayMinLongSideDimension() { return 25 },
    getDisplayMaxLongSideDimension() { return 9982 },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        DimensionsGridConfig,
        DimensionsGridColumnDefinition, //Remove also transloco if this is mocked
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        }
      ],
    });
  });

  describe('getGridOptions', () => {

    ['Round', 'Rectangular'].forEach((shapeI) => {
      it('should provide the right columns to the grid', () => {
        const dataFields = ['longSideDimension', 'gauges'];
        const config = TestBed.inject(DimensionsGridConfig);
        const shape = shapeI;

        expect(config.getGridOptions(shape, undefined).columns.length).toEqual(dataFields.length);
        dataFields.forEach((dataField, index) => {
          expect(config.getGridOptions(shape, undefined).columns[index].dataField).toEqual(dataField);
        });
      });
    });
  });
});
