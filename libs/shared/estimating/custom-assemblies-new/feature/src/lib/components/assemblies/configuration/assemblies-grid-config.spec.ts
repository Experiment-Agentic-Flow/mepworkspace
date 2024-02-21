import { TestBed } from '@angular/core/testing';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { AssembliesGridConfig } from './assemblies-grid-config';
import { TranslocoService } from '@ngneat/transloco';

describe('AssembliesGridConfig', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                AssembliesGridConfig,
                AssembliesGridColumnDefinition,
                { provide: TranslocoService, useValue: { translate: () => { return '' }, getActiveLang: () => { return '' } } },
            ],
        });
    });

    it('should provide the right columns to the grid', () => {
        const dataFields = ['description', 'createdDate', 'modifiedDate'];
        const config = TestBed.inject(AssembliesGridConfig);

        const gridOptions = config.getGridOptions();
        expect(gridOptions.columns.length).toEqual(dataFields.length);
        dataFields.forEach((dataField, index) => {
            expect(gridOptions.columns[index].dataField).toEqual(dataField);
        });
    });
});
