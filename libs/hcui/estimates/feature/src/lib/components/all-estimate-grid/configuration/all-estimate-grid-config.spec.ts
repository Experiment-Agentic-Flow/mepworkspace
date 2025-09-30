import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AllEstimateGridConfig } from './all-estimate-grid-config';

describe('AllEstimateGridConfig', () => {
  let service: AllEstimateGridConfig;

  beforeEach(() => {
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
    });
    service = TestBed.inject(AllEstimateGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to All Estimates grid', () => {
    const dataFields = ['name', 'projectName', 'status', 'estimatorName', 'createdDate', 'dueDate', 'lastOpenedDate'];
    const config = TestBed.inject(AllEstimateGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
      expect(config.options.columns[index].allowResizing).toBeTruthy();
      expect(config.options.columns[index].allowReordering).toBeTruthy();
      expect(config.options.columns[index].allowSorting).toBeTruthy();
    });
  });

  it('should sort the createdDate column of All Estimates grid in descending order ', () => {
    const config = TestBed.inject(AllEstimateGridConfig);

    const createdDateColumn = config.options.columns.find((col) => col.dataField === 'createdDate');

    expect(createdDateColumn.sortOrder).toEqual('desc');
  });

  it('should provide the default toolbar options for Estimate grid', () => {
    const config = TestBed.inject(AllEstimateGridConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });
});
