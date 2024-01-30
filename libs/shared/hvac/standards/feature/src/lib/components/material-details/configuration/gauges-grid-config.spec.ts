import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';
import { GaugesGridConfig } from './gauges-grid-config';
import { of } from 'rxjs';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('GaugesGridConfig', () => {

  beforeEach(() => {
    const translocoLocaleServiceStub = <any>{
      localizeNumber() { },
      getLocale() { return 'en-US' },
    };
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
        GaugesGridConfig,
        GaugesGridColumnDefinition, //Remove also transloco if this is mocked
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        {
          provide: StateService, useValue: {
            userSettings$: of({
              measurementUnit: "MetricScale"
            }),
            region$: of('US')
          }
        }
      ],
    });
  });

  describe('getGridOptions', () => {
    it('should provide the right columns to the grid', () => {
      const dataFields = ['label', 'weight', 'cost'];
      const config = TestBed.inject(GaugesGridConfig);

      expect(config.getGridOptions().columns.length).toEqual(dataFields.length);
      dataFields.forEach((dataField, index) => {
        expect(config.getGridOptions().columns[index].dataField).toEqual(dataField);
      });
    });
  });
});
