import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-layer-selector',
  templateUrl: './layer-selector.component.html',
  styleUrls: ['./layer-selector.component.scss'],
})
export class LayerSelectorComponent implements OnInit, OnDestroy {
  _selectedLayerId: string;
  layers$: Observable<LayerNode[]>;
  unsubscribe = new Subject();

  @Output() layerSelectionChanged = new EventEmitter<LayerNode>();

  constructor(private layersFacade: LayersFacade) {}

  ngOnInit(): void {
    this.layers$ = this.layersFacade.layers$;

    this.layersFacade.activeLayerId$.pipe(takeUntil(this.unsubscribe)).subscribe((activeLayerId) => {
      this._selectedLayerId = activeLayerId ?? 'default';
    });
  }

  public onLayerSelectionChanged(layer: LayerNode) {
    this.layerSelectionChanged.emit(layer);
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
