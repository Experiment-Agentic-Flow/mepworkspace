import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-layer-selector',
  templateUrl: './layer-selector.component.html',
  styleUrls: ['./layer-selector.component.scss'],
})
export class LayerSelectorComponent implements OnInit {
  _selectedLayerId: string;
  allLayers$: Observable<LayerNode[]>;
  selectedLayerId$ = new BehaviorSubject<string>('');

  @Input() set selectedLayer(layerId: string) {
    this._selectedLayerId = layerId || '';
    this.selectedLayerId$.next(this._selectedLayerId);
  }

  @Output() layerSelectionChanged = new EventEmitter<LayerNode>();

  constructor(private layersFacade: LayersFacade) {}

  ngOnInit(): void {
    this.allLayers$ = combineLatest([this.layersFacade.allLayers$, this.selectedLayerId$]).pipe(
      map(([layers, selectedLayerId]) => layers.filter((layer) => !layer.deleted || layer.id === selectedLayerId))
    );
  }

  public onLayerSelectionChanged(layer: LayerNode) {
    this.layerSelectionChanged.emit(layer);
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
  }
}
