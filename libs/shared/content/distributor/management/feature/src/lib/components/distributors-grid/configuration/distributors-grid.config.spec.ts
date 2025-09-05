import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { DistributorsGridConfig } from './distributors-grid.config';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

describe('DistributorsGridConfig', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      showRelationsAdditionalColumns$: EMPTY,
    });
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
        DistributorsGridConfig,
        DistributorsGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide the right columns to item list grid when showRelationsAdditionalColumns is true', () => {
    const dataFields = ['distributor.name', 'distributorAddress', 'emailAddresses', 'erpVendorCode', 'statusUtc', 'status', 'actions'];
    const config = TestBed.inject(DistributorsGridConfig);
    const stateService = TestBed.inject(StateService);
    stateService.showRelationsAdditionalColumns$ = of(true);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
