import { TestBed } from '@angular/core/testing';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { AssembliesGridConfig } from './assemblies-grid-config';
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
      const expectedColumns = [
        { dataField: 'description', width: '60%', minWidth: 150 },
        { dataField: 'created', width: '17%', minWidth: 100 },
        { dataField: 'modified', width: '17%', minWidth: 100 },
      ];
      const config = TestBed.inject(AssembliesGridConfig);
      const columnDefinitions = TestBed.inject(AssembliesGridColumnDefinition);
      const assemblySpy = jest.spyOn(columnDefinitions, 'assemblyDescription', 'get');
      const designationSpy = jest.spyOn(columnDefinitions, 'designationDescription', 'get');

      const gridOptions = config.getGridOptions(AssemblyCategory.Assembly);
      expect(gridOptions.columns.length).toEqual(expectedColumns.length);
      expect(assemblySpy).toHaveBeenCalled();
      expect(designationSpy).not.toHaveBeenCalled();
      expectedColumns.forEach((expected, index) => {
        expect(gridOptions.columns[index].dataField).toEqual(expected.dataField);
        expect(gridOptions.columns[index].width).toEqual(expected.width);
        expect(gridOptions.columns[index].minWidth).toEqual(expected.minWidth);
      });
    });

    it('should provide the right columns to the grid for when the assemblyCategory is a designation', () => {
      const expectedColumns = [
        { dataField: 'key', width: '5%', minWidth: 100 },
        { dataField: 'description', width: '35%', minWidth: 150 },
        { dataField: 'assemblyType', width: '26%', minWidth: 100 },
        { dataField: 'created', width: '17%', minWidth: 100 },
        { dataField: 'modified', width: '17%', minWidth: 100 },
      ];
      const config = TestBed.inject(AssembliesGridConfig);
      const columnDefinitions = TestBed.inject(AssembliesGridColumnDefinition);
      const assemblySpy = jest.spyOn(columnDefinitions, 'assemblyDescription', 'get');
      const designationSpy = jest.spyOn(columnDefinitions, 'designationDescription', 'get');
      const keySpy = jest.spyOn(columnDefinitions, 'key', 'get');

      const gridOptions = config.getGridOptions(AssemblyCategory.Designation);
      expect(gridOptions.columns.length).toEqual(expectedColumns.length);
      expect(assemblySpy).not.toHaveBeenCalled();
      expect(designationSpy).toHaveBeenCalled();
      expect(keySpy).toHaveBeenCalled();
      expectedColumns.forEach((expected, index) => {
        expect(gridOptions.columns[index].dataField).toEqual(expected.dataField);
        expect(gridOptions.columns[index].width).toEqual(expected.width);
        expect(gridOptions.columns[index].minWidth).toEqual(expected.minWidth);
      });
    });
  });
});
