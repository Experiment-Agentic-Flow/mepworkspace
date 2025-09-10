import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DropdownPosition, NgSelectComponent } from '@ng-select/ng-select';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-layer-selector',
  templateUrl: './layer-selector.component.html',
  styleUrls: ['./layer-selector.component.scss'],
  standalone: false,
})
export class LayerSelectorComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('selectComponent') selectComponent: NgSelectComponent;
  @ViewChild('searchField') searchField: ElementRef;

  _selectedLayerId: string = null;
  filteredLayers: LayerNode[] = [];
  searchValue = '';
  allLayers: LayerNode[] = [];

  private unsubscribe$ = new Subject<void>();

  @Input() selectedLayerId: string;
  @Input() dropdownPosition: DropdownPosition = 'auto';

  @Output() layerSelectionChanged = new EventEmitter<LayerNode>();

  constructor(private layersFacade: LayersFacade) {}

  ngOnChanges(changes: SimpleChanges): void {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        if (propName === 'selectedLayerId') {
          const changedProp = changes[propName];
          this._selectedLayerId = changedProp.currentValue || 'default';
        }
      }
    }
  }

  ngOnInit(): void {
    this.layersFacade.layers$
      .pipe(
        takeUntil(this.unsubscribe$),
        map((layers) => layers.filter((layer) => !layer.deleted || layer.id === this._selectedLayerId))
      )
      .subscribe((layers) => {
        this.allLayers = layers;
        this.filterLayers(this.searchValue);
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onLayerSelectionChanged(layer: LayerNode) {
    this.layerSelectionChanged.emit(layer);

    // In order to trigger the change event and call "changeFilter" function it is needed to lose focus from the
    // input search.
    // https://ultimatecourses.com/blog/difference-change-ngmodelchange-angular#:~:text=the%20user%20has-,blurred,
    // -the%20input
    this.searchField?.nativeElement.blur();
  }

  onLayerClosed() {
    this.selectComponent.blur();
  }

  openLayerSelector() {
    this.selectComponent.open();
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
    this.selectComponent.close();
  }

  changeFilter($event) {
    // this is needed because ngModel is bound in both ng-select and the child input so it emits twice
    $event.stopPropagation();
  }

  filterLayers(searchValue: string) {
    this.searchValue = searchValue;

    if (this.searchValue) {
      const filterCaseInsensitive = searchValue?.toLocaleLowerCase();
      this.filteredLayers = this.allLayers.filter((layer) =>
        layer.nodeName.toLocaleLowerCase().includes(filterCaseInsensitive)
      );
    } else {
      this.filteredLayers = [...this.allLayers];
    }
  }

  clearLayerSearch() {
    this.searchValue = '';
    this.filterLayers(this.searchValue);
  }
}
