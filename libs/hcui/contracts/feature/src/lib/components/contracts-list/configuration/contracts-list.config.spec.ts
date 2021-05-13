import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContractsListColumnDefinition } from './contracts-list-column-definition';
import { ContractsListConfig } from './contracts-list.config';

describe('ContractsListConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [ ContractsListConfig, ContractsListColumnDefinition ],
    });
  });

  it('should provide the right columns for the Contracts List', () => {
    const dataFields = ['contractId', 'name', 'description', 'createdDate', 'status'];

    const config = TestBed.inject(ContractsListConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);

    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
