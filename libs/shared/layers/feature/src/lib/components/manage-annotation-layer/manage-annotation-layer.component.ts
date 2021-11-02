import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { createColumnOptions, createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-manage-annotation-layer',
  templateUrl: './manage-annotation-layer.component.html',
  styleUrls: ['./manage-annotation-layer.component.scss'],
})
export class ManageAnnotationLayerComponent implements OnInit, OnDestroy {
  @Input() isSliderOpened: boolean;
  @Output() sliderClosed = new EventEmitter();

  alive = true;

  toolbarItems: MEPToolbarItem[];
  isLayerSaving$: Observable<boolean>;
  isBusy$: Observable<boolean>;

  isPopupVisible$: Observable<boolean>;

  name = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    allowSorting: false,
    width: '60%',
    caption: this.translocoService.translate('layersFeature.manageLayer.name'),
    calculateCellValue: (rowData) => { return rowData.nodeName === 'Default' ? this.translocoService.translate('layersFeature.manageLayer.defaultLayer') : rowData.nodeName }
  });

  defaultStyle = createColumnOptions({
    dataField: 'metadata.styleReferenceId',
    cssClass: 'read-only-cell',
    allowSorting: false,
    width: '40%',
    caption: this.translocoService.translate('layersFeature.manageLayer.defaultStyle'),
  });

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.name, this.defaultStyle],
  });

  constructor(private translocoService: TranslocoService, private layersFacade: LayersFacade, private confirmationDialog: ConfirmationDialog) {
    this.configureGridOptions();
  }
  private configureGridOptions() {
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onSelectionChanged(event) {
    if (event.selectedRowsData.length) {
      this.layersFacade.setSelectedLayer(event.selectedRowsData[0].id);
    } else {
      this.layersFacade.clearSelectedLayer();
    }
  }

  ngOnInit(): void {
    this.gridOptions.editing.allowUpdating = false;
    this.isPopupVisible$ = this.layersFacade.isPopupVisible$;
    this.isBusy$ = this.layersFacade.isBusy$;
    this.isLayerSaving$ = this.layersFacade.isLayerSaveInProgress$;

    this.layersFacade.layers$.pipe(takeWhile(() => this.alive)).subscribe(allLayers => {
      this.gridOptions.dataSource = allLayers
    });
    this.toolbarItems = [
      {
        location: 'after',
        template: 'deleteAction',
        disableItem$: this.layersFacade.IsDisableDeleteOrEdit$,
        tooltipText: this.translocoService.translate('layersFeature.manageLayer.deleteLayer'),
        //itemClicked: (_) => this.deleteStyle()
      },
      {
        location: 'after',
        template: 'addAction',
        tooltipText: this.translocoService.translate('layersFeature.manageLayer.createLayer'),
      }
    ] as MEPToolbarItem[];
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
      default: {
        break;
      }
    }
  }

  onAddLayer() {
    this.layersFacade.toggleCreateLayerDialog(true);
  }
  onDeleteLayer() {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe(deleteConfirmed => {
      if (deleteConfirmed) {
        //this.stylesFacade.deleteStyle();
        console.log('delete layer triggered');
        this.layersFacade.deleteLayer()
      }
    });
  }
  onCreateLayerCanceled() {
    this.layersFacade.toggleCreateLayerDialog(false);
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
    this.alive = false;
  }
}