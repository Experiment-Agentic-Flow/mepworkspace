import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-layer-selector',
  templateUrl: './layer-selector.component.html',
  styleUrls: ['./layer-selector.component.scss'],
})
export class LayerSelectorComponent implements OnInit {
  _selectedLayerId: string;
  layers$: Observable<LayerNode[]>;

  @Input() set selectedLayer(layerId: string) {
    this._selectedLayerId = layerId || 'default';
  }

  @Output() layerSelectionChanged = new EventEmitter<LayerNode>();

  constructor(private layersFacade: LayersFacade) {}

  ngOnInit(): void {
    this.layers$ = this.layersFacade.layers$;
  }

  public onLayerSelectionChanged(layer: LayerNode) {
    this.layerSelectionChanged.emit(layer);
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
  }
}
