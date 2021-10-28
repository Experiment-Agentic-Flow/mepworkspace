import { Injectable, OnDestroy } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { Style } from '@hcworkspace/data-models/estimate-models';
import CustomStore from 'devextreme/data/custom_store';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';

@Injectable({
    providedIn: 'root'
})

export class ManageAnnotationLayersGridColumnDefinition implements OnDestroy {
    isAlive = true;
    styles: Array<Style> = [];
    styleStore: CustomStore;

    get name(): MEPColumnOptions {
        return createColumnOptions({
            dataField: 'nodeName',
            cssClass: 'read-only-cell',
            allowSorting: false,
            width: '60%',
            caption: this.translocoService.translate('layersFeature.manageLayer.name'),
        });
    }

    get defaultStyle(): MEPColumnOptions {
        return createColumnOptions({
            dataField: 'metadata.styleReferenceId',
            cssClass: 'read-only-cell',
            allowSorting: false,
            allowEditing: false,
            width: '40%',
            caption: this.translocoService.translate('layersFeature.manageLayer.defaultStyle'),
            lookup: { allowClearing: true, dataSource: this.styleStore, displayExpr: 'name', valueExpr: 'id' },
        });
    }

    constructor(private translocoService: TranslocoService, private stateService: StateService) {
        this.stateService.styles$
            .pipe(takeWhile(() => this.isAlive))
            .subscribe(styles => this.styles = styles);
        this.initStore();
    }

    initStore() {
        this.styleStore = new CustomStore({
            cacheRawData: false,
            loadMode: 'raw',
            load: () => { return this.styles; }
        });
    }

    ngOnDestroy(): void {
        this.isAlive = false;
    }
}
