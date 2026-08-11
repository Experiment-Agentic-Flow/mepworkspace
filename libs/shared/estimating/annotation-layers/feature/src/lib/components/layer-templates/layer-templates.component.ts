import { Component, OnDestroy, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, skip, take, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

@Component({
  selector: 'mep-layer-templates',
  templateUrl: './layer-templates.component.html',
  styleUrls: ['./layer-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LayerTemplatesComponent implements OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  userId: string;
  createEditPopupTitle: string;
  createEditLayerTemplateDialogOpenState$ = this.layersFacade.isSaveTemplateDialogOpen$;
  selectedLayerTemplate: LayerTemplate;
  private unsubscribe$ = new Subject<void>();
  private selectedRowsBehaviorSubject = new BehaviorSubject<LayerTemplate>(null);

  constructor(
    private dialogService: MepDialogService,
    private layersFacade: LayersFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private layerGridConfig: LayerTemplatesGridConfig
  ) {
    this.configureGridOptions();

    this.stateService.userId$
      .pipe(
        take(1),
        tap((userId) => (this.userId = userId)),
        map((userId) => `layer-templates-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));
  }

  private configureGridOptions() {
    this.gridOptions = this.layerGridConfig.getGridOptions();
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`${featureScopeName}.layerTemplates.search`),
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'layer-templates-list-delete-button',
        disableItem$: this.selectedRowsBehaviorSubject.pipe(map((selectedItem) => !selectedItem)),
        tooltipText: this.translocoService.translate(`${featureScopeName}.layerTemplatesToolbar.deleteButton`),
        itemClicked: () => this.onDeleteLayerTemplate(),
      },
      {
        ...defaultEditToolbarItem,
        id: 'layer-templates-list-edit-button',
        disableItem$: this.selectedRowsBehaviorSubject.pipe(map((selectedItem) => !selectedItem)),
        tooltipText: this.translocoService.translate(`${featureScopeName}.layerTemplatesToolbar.editButton`),
        itemClicked: () => this.editLayerTemplate(),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'add-layer-template-button',
        text: this.translocoService.translate(`${featureScopeName}.layerTemplates.newTemplate`),
        itemClicked: () => this.createLayerTemplate(),
      },
    ];
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onSelectionChanged = (event) => {
      this.selectedRowsBehaviorSubject.next((event.selectedRowsData || [])[0]);
    };

    this.layersFacade.layerTemplates$.pipe(takeUntil(this.unsubscribe$)).subscribe((layerTemplates) => {
      this.gridOptions.dataSource = layerTemplates;
    });
  }

  private createLayerTemplate() {
    this.selectedLayerTemplate = null;
    this.createEditPopupTitle = this.translocoService.translate(`${featureScopeName}.layerTemplates.newLayerTemplate`);
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  private editLayerTemplate() {
    this.selectedLayerTemplate = this.selectedRowsBehaviorSubject.value;
    this.createEditPopupTitle = this.translocoService.translate(`${featureScopeName}.layerTemplates.editLayerTemplate`);

    //load layer nodes for selected layer template
    if (!Array.isArray(this.selectedLayerTemplate.layers) || !(this.selectedLayerTemplate.layers.length > 0)) {
      this.layersFacade.layerTemplates$
        .pipe(takeUntil(this.unsubscribe$), skip(1), take(1))
        .subscribe((layerTemplates) => {
          const layerTemplate = layerTemplates.find((t) => t.id === this.selectedLayerTemplate.id);
          this.selectedLayerTemplate = layerTemplate;
          this.layersFacade.toggleSaveLayerTemplateDialog();
        });

      this.layersFacade.loadLayersForLayerTemplate(this.selectedLayerTemplate.id);
    } else {
      this.layersFacade.toggleSaveLayerTemplateDialog();
    }
  }

  private onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const searchPanelIndex = items.findIndex((item) => item.name === 'searchPanel');
    items[searchPanelIndex].location = 'before';
    items.unshift(items.splice(searchPanelIndex, 1)[0]);
  }

  onCreateLayerTemplateCanceled() {
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  private onDeleteLayerTemplate() {
    this.selectedLayerTemplate = this.selectedRowsBehaviorSubject.value;

    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed && this.selectedLayerTemplate) {
        this.layersFacade.deleteLayerTemplate(this.selectedLayerTemplate.id);
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
