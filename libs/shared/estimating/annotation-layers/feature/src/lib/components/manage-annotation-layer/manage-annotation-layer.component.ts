import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { ManageAnnotationLayersGridConfig } from './configuration/manage-annotation-layer.grid.config';
import { ManageAnnotationLayersGridColumnDefinition } from './configuration/manage-annotation-layer.column.definition';

@Component({
  selector: 'mep-manage-annotation-layer',
  templateUrl: './manage-annotation-layer.component.html',
  styleUrls: ['./manage-annotation-layer.component.scss'],
  providers: [ManageAnnotationLayersGridConfig, ManageAnnotationLayersGridColumnDefinition],
  standalone: false
})
export class ManageAnnotationLayerComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  @Input() isSliderOpened: boolean;
  @Output() sliderClosed = new EventEmitter();

  toolbarItems: MEPToolbarItem[];
  isLayerSaving$: Observable<boolean>;
  isLayerEdit$: Observable<boolean>;
  isBusy$: Observable<boolean>;

  isCreateOrEditLayerPopupVisible$: Observable<boolean>;
  isImportLayerTemplatePopupVisible$: Observable<boolean>;
  styles: Array<Style> = [];
  gridOptions: MEPGridOptions;
  selectionChangedRaised = false;
  layer: LayerNode;
  unsubscribe = new Subject<void>();

  constructor(
    private translocoService: TranslocoService,
    private layersFacade: LayersFacade,
    private layerGridConfig: ManageAnnotationLayersGridConfig,
    private dialogService: MepDialogService,
    private stateService: StateService
  ) {
    this.configureGridOptions();
  }

  private configureGridOptions() {
    this.gridOptions = this.layerGridConfig.getGridOptions();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }
  onRowClick = (event) => {
    if (!this.selectionChangedRaised) {
      const dataGrid = event.component;
      const keys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(keys);
    }
    this.selectionChangedRaised = false;
  };
  onSelectionChanged(event) {
    this.selectionChangedRaised = true;
    if (event.selectedRowsData.length && event.selectedRowsData[0].id) {
      this.layersFacade.setSelectedLayer(event.selectedRowsData[0].id);
    } else {
      this.layersFacade.clearSelectedLayer();
    }
  }

  ngOnInit(): void {
    this.isCreateOrEditLayerPopupVisible$ = this.layersFacade.isCreateOrEditLayerPopupVisible$;
    this.isBusy$ = this.layersFacade.isBusy$;
    this.isLayerSaving$ = this.layersFacade.isLayerSaveInProgress$;
    this.isImportLayerTemplatePopupVisible$ = this.layersFacade.isImportLayerTemplatePopupVisible$;

    this.toolbarItems = [
      {
        location: 'after',
        template: 'deleteAction',
        disableItem$: this.layersFacade.IsDisableDeleteOrEdit$,
        tooltipText: this.translocoService.translate(`${featureScopeName}.manageLayer.deleteLayer`),
      },
      {
        location: 'after',
        template: 'editAction',
        disableItem$: this.layersFacade.IsDisableDeleteOrEdit$,
        tooltipText: this.translocoService.translate('stylesFeature.style.edit'),
      },
      {
        location: 'after',
        template: 'customAction',
        tooltipText: this.translocoService.translate(
          `${featureScopeName}.importLayerTemplate.importLayerTemplateTitle`
        ),
        templateCssClass: 'theme-input-icon ticons ticons-content_export action-icon',
      } as MEPToolbarItem,
      {
        location: 'after',
        template: 'addAction',
        tooltipText: this.translocoService.translate(`${featureScopeName}.manageLayer.createLayer`),
      },
    ] as MEPToolbarItem[];

    //Wanted to refresh the grid on any changes in layers or styles
    combineLatest([this.layersFacade.activeLayers$, this.stateService.jobStyles$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([activeLayers, _]) => {
        this.gridOptions.dataSource = activeLayers;
        this.mepGrid?.dxGrid?.instance.refresh();
      });
  }

  onActionItemClicked(action: string) {
    switch (action) {
      case 'add': {
        this.onAddLayer();
        break;
      }
      case 'delete': {
        this.onDeleteLayer();
        break;
      }
      case 'edit': {
        this.onEditLayer();
        break;
      }
      case 'custom': {
        this.layersFacade.toggleImportLayerTemplateDialog();
        break;
      }
      default: {
        break;
      }
    }
  }

  onAddLayer() {
    this.layer = null;
    this.layersFacade.toggleCreateLayerDialog(true);
  }

  onEditLayer() {
    this.layer = { ...this.mepGrid.dxGrid.selectedRowKeys[0] };
    this.layersFacade.toggleCreateLayerDialog(true);
  }

  onDeleteLayer() {
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$
    .pipe(takeUntil(this.unsubscribe)).subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.layersFacade.deleteLayer();
      }
    });
  }
  onCreateLayerCanceled() {
    this.layersFacade.toggleCreateLayerDialog(false);
  }

  onImportLayerTemplateCanceled() {
    this.layersFacade.toggleImportLayerTemplateDialog();
  }

  onClose() {
    this.sliderClosed.emit();
  }

  onShowing(e) {
    //different approach to handle overlay styles
    //https://supportcenter.devexpress.com/ticket/details/t684542/customize-dx-overlay-content-css/
    e.component._$content[0].style.overflow = 'visible';
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
