import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
import { StateService } from '@hcworkspace/sxui/procurement-projects/feature';
import { PriceRequestListGridColumnDefinition } from "./price-request-list-grid-column-definition";
import { PriceRequestListGridConfig } from "./price-request-list-grid.config";

describe('PriceRequestListGridConfig', () => {
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <StateService>{
      userId$: userIdSubject.asObservable(),
    };

    const columnDefinitionStub = MockService(PriceRequestListGridColumnDefinition, {
      job: {
        dataField: 'job',
      },
      id: {
        dataField: 'id',
      },
      branch: {
        dataField: 'branch',
      },
      requestType: {
        dataField: 'requestType',
      },
      requested: {
        dataField: 'requested',
      },
      contractor: {
        dataField: 'contractor',
      },
      requestedBy: {
        dataField: 'requestedBy',
      },
      priceColumn: {
        dataField: 'priceColumn',
      },
      items: {
        dataField: 'items',
      },
      distributorPrice: {
        dataField: 'distributorPrice',
      },
      mainItem: {
        dataField: 'mainItem',
      },
      altOnly: {
        dataField: 'altOnly',
      },
      noPrice: {
        dataField: 'noPrice',
      },
      noMatch: {
        dataField: 'noMatch',
      },
      alt: {
        dataField: 'alt',
      },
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
        PriceRequestListGridConfig,
        { provide: PriceRequestListGridColumnDefinition, useFactory: () => columnDefinitionStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide the right columns to BOM grid', () => {
    const dataFields = [
      'job',
      'distributorPrice',
    ];
    const config = TestBed.inject(PriceRequestListGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should return the grid options', () => {
      const gridConfig = TestBed.inject(PriceRequestListGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user and the grid', () => {
    userIdSubject.next('user-id-1');

    const gridConfig = TestBed.inject(PriceRequestListGridConfig);
    expect(gridConfig.options.stateStoring.storageKey).toEqual('price-request-list-state-user-id-1');
  });
});
