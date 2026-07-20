import { TestBed } from '@angular/core/testing';
import { ContractorsListGridColumnDefinition } from './contractors-list-grid-column-definition';
import { MockService } from 'ng-mocks';
import { ContractorsListGridConfig } from './contractors-list-grid-config';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('ContractorsListGridConfig', () => {
  beforeEach(() => {
    const contractorsListGridColumnDefinition = MockService(ContractorsListGridColumnDefinition, {
      supplier: {
        dataField: 'supplier',
      },
      contractor: {
        dataField: 'contractor',
      },
      relationship: {
        dataField: 'relationship',
      },
    });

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
        ContractorsListGridConfig,
        { provide: ContractorsListGridColumnDefinition, useFactory: () => contractorsListGridColumnDefinition },
      ],
    });
  });

  it('should provide right columns to the order list grid and right setup for pagination', () => {
    const dataFields = ['supplier', 'contractor', 'relationship'];
    const allowedPageSizes: number[] = [25, 50, 100];

    const config = TestBed.inject(ContractorsListGridConfig);
    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });

    expect(options.paging.enabled).toEqual(true);
    expect(options.paging.pageIndex).toEqual(0);
    expect(options.paging.pageSize).toEqual(allowedPageSizes[0]);

    expect(options.pager.allowedPageSizes).toEqual(allowedPageSizes);
    expect(options.pager.showPageSizeSelector).toEqual(true);
    expect(options.pager.visible).toEqual(true);
  });
});
