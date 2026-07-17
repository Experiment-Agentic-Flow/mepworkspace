import { TestBed } from '@angular/core/testing';
import { AiSchedulesPreviewGridColumnDefinition } from './ai-schedules-preview-grid-column-definition';
import { AiSchedulesPreviewGridConfig } from './ai-schedules-preview-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

describe('AiDesignationsPreviewGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AiSchedulesPreviewGridConfig,
        AiSchedulesPreviewGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            getActiveLang: () => {
              return '';
            },
          },
        },
      ],
    });
  });

  describe('getGridColumns', () => {
    it('should provide the right columns to the grid', () => {
      const dataFields = ['key', 'description'];
      const config = TestBed.inject(AiSchedulesPreviewGridConfig);
      const columnDefinitions = TestBed.inject(AiSchedulesPreviewGridColumnDefinition);
      const designationKeySpy = jest.spyOn(columnDefinitions, 'designationKey', 'get');
      const designationDescriptionSpy = jest.spyOn(columnDefinitions, 'designationDescription', 'get');

      const gridOptions = config.getGridOptions();

      expect(gridOptions.columns.length).toEqual(dataFields.length);
      expect(designationKeySpy).toHaveBeenCalled();
      expect(designationDescriptionSpy).toHaveBeenCalled();
      dataFields.forEach((dataField, index) => {
        expect(gridOptions.columns[index].dataField).toEqual(dataField);
      });
    });
  });
});
