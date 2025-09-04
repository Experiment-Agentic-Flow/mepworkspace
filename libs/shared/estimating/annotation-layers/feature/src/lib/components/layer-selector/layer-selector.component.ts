import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DropdownPosition, NgSelectComponent } from '@ng-select/ng-select';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-layer-selector',
  templateUrl: './layer-selector.component.html',
  styleUrls: ['./layer-selector.component.scss'],
  standalone: false,
})
export class LayerSelectorComponent implements OnInit {
  @ViewChild('selectComponent') selectComponent: NgSelectComponent;
  _selectedLayerId: string;
  layers$: Observable<LayerNode[]>;
  selectedLayerId$ = new BehaviorSubject<string>('');

  @Input() set selectedLayer(layerId: string) {
    this._selectedLayerId = layerId || '';
    this.selectedLayerId$.next(this._selectedLayerId);
  }
  @Input() dropdownPosition: DropdownPosition = 'auto';

  @Output() layerSelectionChanged = new EventEmitter<LayerNode>();

  constructor(private layersFacade: LayersFacade) {}

  ngOnInit(): void {
    this.layers$ = combineLatest([this.layersFacade.layers$, this.selectedLayerId$]).pipe(
      map(([layers, selectedLayerId]) => layers.filter((layer) => !layer.deleted || layer.id === selectedLayerId))
    );
  }

  public onLayerSelectionChanged(layer: LayerNode) {
    this.layerSelectionChanged.emit(layer);
  }

  public onLayerClosed() {
    this.selectComponent.blur();
  }

  public openLayerSelector() {
    this.selectComponent.open();
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
    this.selectComponent.close();
  }
}
