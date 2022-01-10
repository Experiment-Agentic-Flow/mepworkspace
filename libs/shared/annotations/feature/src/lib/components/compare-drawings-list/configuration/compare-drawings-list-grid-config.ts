import { Injectable } from '@angular/core';
import { DrawingGridColumnDefinition } from '@hcworkspace/shared/drawings/feature';
import { ScalesWithoutDropdownCellTemplateComponent } from '@hcworkspace/shared/drawings/ui';
import { createGridOptions, MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
    providedIn: 'root',
})
export class CompareDrawingsListGridConfig {
    options: MEPGridOptions;

    constructor(
        private columnDefinitions: DrawingGridColumnDefinition,
        private translocoService: TranslocoService
    ) {
        this.options = createGridOptions({
            keyExpr: 'id',
            columns: this.getColumns(),
            width: '100%',
            showBorders: true,
            showColumnLines: false,
            showRowLines: true,
            hoverStateEnabled: true,
            selection: { mode: 'single' },
            editing: { 'allowUpdating': false },
            noDataText: this.translocoService.translate('sharedAnnotations.drawingCompare.noDrawings')
        })
    }

    getGridOptions() {
        return this.options;
    }

    getColumns(): MEPColumnOptions[] {
        const name = { ...this.columnDefinitions.name, width: '35%', sortOrder: undefined };
        const scale = {
            ...this.columnDefinitions.scale,
            dataField: 'scale',
            allowEditing: false,
            showEditorAlways: false,
            cssClass: '',
            lookup: {},
            allowSorting: false,
            width: '25%',
            customCellTemplate: {
                templateName: 'scalesWithoutDropdownCellTemplate',
                component: ScalesWithoutDropdownCellTemplateComponent,
            },
        };
        const hasAnnotations = { ...this.columnDefinitions.hasAnnotations, width: '15%' }
        const uploaded = { ...this.columnDefinitions.uploaded, width: '25%' }
        return [
            name,
            scale,
            hasAnnotations,
            uploaded
        ]
    }
}
