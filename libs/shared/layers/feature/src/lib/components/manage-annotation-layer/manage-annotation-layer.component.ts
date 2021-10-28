import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { ManageAnnotationLayersGridConfig } from './configuration/manage-annotation-layer.grid.config';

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

  isPopupVisible$: Observable<boolean>;
  styles: Array<Style> = [];

  gridOptions: MEPGridOptions;

  constructor(
    private translocoService: TranslocoService,
    private layersFacade: LayersFacade,
    private layerGridConfig: ManageAnnotationLayersGridConfig) {
    this.configureGridOptions();
  }
  private configureGridOptions() {
    this.gridOptions = this.layerGridConfig.getGridOptions();
  }

  ngOnInit(): void {
    this.isPopupVisible$ = this.layersFacade.isPopupVisible$;
    this.isLayerSaving$ = this.layersFacade.isLayerSaveInProgress$;

    this.toolbarItems = [
      {
        location: 'after',
        template: 'addAction',
        tooltipText: this.translocoService.translate('layersFeature.manageLayer.createLayer'),
      }
    ] as MEPToolbarItem[];

    this.layersFacade.layers$.pipe(takeWhile(() => this.alive)).subscribe(allLayers => {
      this.gridOptions.dataSource = allLayers;
      debugger;
    });
  }

  onActionItemClicked(action: string) {
    switch (action) {
      case 'add': {
        this.onAddLayer();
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