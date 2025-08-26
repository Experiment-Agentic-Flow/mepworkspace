import { TestBed } from '@angular/core/testing';
import { AiDesignationsPreviewGridColumnDefinition  } from './ai-designations-preview-grid-column-definition';
import { AiDesignationsPreviewGridConfig  } from './ai-designations-preview-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

describe('AiDesignationsPreviewGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AiDesignationsPreviewGridConfig,
        AiDesignationsPreviewGridColumnDefinition ,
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
      const dataFields = ['description'];
      const config = TestBed.inject(AiDesignationsPreviewGridConfig);
      const columnDefinitions = TestBed.inject(AiDesignationsPreviewGridColumnDefinition );
      const designationSpy = jest.spyOn(columnDefinitions,'designationDescription', 'get');

       const gridOptions = config.getGridOptions();
      
      expect(gridOptions.columns.length).toEqual(dataFields.length);
      expect(designationSpy).toHaveBeenCalled();
      dataFields.forEach((dataField, index) => {
        expect(gridOptions.columns[index].dataField).toEqual(dataField);
      });
    });
  });
});
