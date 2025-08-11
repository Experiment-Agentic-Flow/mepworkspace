import { TestBed } from '@angular/core/testing';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { AssembliesGridConfig } from './ai-designations-list-preview-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

describe('AssembliesGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssembliesGridConfig,
        AssembliesGridColumnDefinition,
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
    it('should provide the right columns to the grid for when the assemblyCategory is an assembly', () => {
      const dataFields = ['description', 'created', 'modified'];
      const config = TestBed.inject(AssembliesGridConfig);
      const columnDefinitions = TestBed.inject(AssembliesGridColumnDefinition);
      const assemblySpy = jest.spyOn(columnDefinitions,'assemblyDescription', 'get');
      const designationSpy = jest.spyOn(columnDefinitions,'designationDescription', 'get');

      const gridOptions = config.getGridOptions(AssemblyCategory.Assembly);
      expect(gridOptions.columns.length).toEqual(dataFields.length);
      expect(assemblySpy).toHaveBeenCalled();
      expect(designationSpy).not.toHaveBeenCalled();
      dataFields.forEach((dataField, index) => {
        expect(gridOptions.columns[index].dataField).toEqual(dataField);
        expect(gridOptions.columns[index].width).toEqual('33%');
      });
    });

    it('should provide the right columns to the grid for when the assemblyCategory is a designation', () => {
        const dataFields = ['description', 'assemblyType', 'created', 'modified'];
        const config = TestBed.inject(AssembliesGridConfig);
        const columnDefinitions = TestBed.inject(AssembliesGridColumnDefinition);
        const assemblySpy = jest.spyOn(columnDefinitions,'assemblyDescription', 'get');
        const designationSpy = jest.spyOn(columnDefinitions,'designationDescription', 'get');
  
        const gridOptions = config.getGridOptions(AssemblyCategory.Designation);
        expect(gridOptions.columns.length).toEqual(dataFields.length);
        expect(assemblySpy).not.toHaveBeenCalled();
        expect(designationSpy).toHaveBeenCalled();
        dataFields.forEach((dataField, index) => {
          expect(gridOptions.columns[index].dataField).toEqual(dataField);
          expect(gridOptions.columns[index].width).toEqual('25%');
        });
    });
  });
});
