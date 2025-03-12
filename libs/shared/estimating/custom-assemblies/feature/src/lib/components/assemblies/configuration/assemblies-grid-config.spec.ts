import { TestBed } from '@angular/core/testing';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { AssembliesGridConfig } from './assemblies-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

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
      const assemblySpy = jest.spyOn(columnDefinitions,'assemblyDescription', 'get').mockReturnValue({
        dataField: 'description',
        caption: 'assemblyDescription',
      })
      const designationSpy = jest.spyOn(columnDefinitions,'designationDescription', 'get').mockReturnValue({
        dataField: 'description',
        caption: 'designationDescription',
      })

      const gridOptions = config.getGridOptions(AssemblyCategory.Assembly);
      expect(gridOptions.columns.length).toEqual(dataFields.length);
      expect(assemblySpy).toHaveBeenCalled();
      expect(designationSpy).not.toHaveBeenCalled();
      dataFields.forEach((dataField, index) => {
        expect(gridOptions.columns[index].dataField).toEqual(dataField);
      });
    });
    it('should provide the right columns to the grid for when the assemblyCategory is a designation', () => {
        const dataFields = ['description', 'created', 'modified'];
        const config = TestBed.inject(AssembliesGridConfig);
        const columnDefinitions = TestBed.inject(AssembliesGridColumnDefinition);
        const assemblySpy = jest.spyOn(columnDefinitions,'assemblyDescription', 'get').mockReturnValue({
            dataField: 'description',
            caption: 'assemblyDescription',
          })
          const designationSpy = jest.spyOn(columnDefinitions,'designationDescription', 'get').mockReturnValue({
            dataField: 'description',
            caption: 'designationDescription',
          })
    
  
        const gridOptions = config.getGridOptions(AssemblyCategory.Designation);
        expect(gridOptions.columns.length).toEqual(dataFields.length);
        expect(assemblySpy).not.toHaveBeenCalled();
        expect(designationSpy).toHaveBeenCalled();
        dataFields.forEach((dataField, index) => {
          expect(gridOptions.columns[index].dataField).toEqual(dataField);
        });
    });
  });
});
