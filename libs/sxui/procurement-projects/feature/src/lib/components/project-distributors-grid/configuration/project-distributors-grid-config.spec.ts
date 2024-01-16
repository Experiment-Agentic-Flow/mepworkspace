import { ProjectDistributorsGridColumnDefinition } from './project-distributors-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { ProjectDistributorsGridConfig } from './project-distributors-grid-config';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ProjectDistributorsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ProjectDistributorsGridConfig,
        ProjectDistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to Project Distributors grid', () => {
    const dataFields = ['distributor.name', 'distributor.id'];
    const config = TestBed.inject(ProjectDistributorsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(ProjectDistributorsGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });
});
