import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { AssembliesGridConfig } from './assemblies-grid-config';

describe('AssembliesGridConfig', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule],
            providers: [
                AssembliesGridConfig,
                AssembliesGridColumnDefinition,
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
            ],
        });
    });

    it('should provide the right columns to the grid', () => {
        const dataFields = ['assetName', 'createdDate', 'modifiedDate'];
        const config = TestBed.inject(AssembliesGridConfig);

        const gridOptions = config.getGridOptions();
        expect(gridOptions.columns.length).toEqual(dataFields.length);
        dataFields.forEach((dataField, index) => {
            expect(gridOptions.columns[index].dataField).toEqual(dataField);
        });
    });
});
