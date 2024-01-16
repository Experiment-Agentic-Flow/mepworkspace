import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { DistributorsGridConfig } from './distributors-grid.config';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

describe('DistributorsGridConfig', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      isVendorCodeVisible$: EMPTY,
    });
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DistributorsGridConfig,
        DistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide the right columns to item list grid when isVendorCodeVisible is true', () => {
    const dataFields = ['distributor.name', 'distributorAddress', 'erpVendorCode', 'statusUtc', 'status', 'actions'];
    const config = TestBed.inject(DistributorsGridConfig);
    const stateService = TestBed.inject(StateService);
    stateService.isVendorCodeVisible$ = of(true);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
