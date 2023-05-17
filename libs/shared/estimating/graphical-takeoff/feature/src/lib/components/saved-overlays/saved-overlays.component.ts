import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { DrawingOverlay } from "@hcworkspace/shared/estimating/drawings/model";

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent implements OnChanges {
  @Input() overlaysForDrawing: DrawingOverlay[];
  @Output() selectedItemChanged = new EventEmitter();
  @Output() compareDrawingClicked = new EventEmitter();
  @Output() deleteClicked = new EventEmitter();
  @Output() showOverlayClicked = new EventEmitter<{
    show: boolean;
    overlayId: string;
  }>();
  @Output() exportOverlayClicked = new EventEmitter();

  selectedItem;
  selectedKeys = [];
  toggleInProgress = false;
  currentOverlayToggleComponent: { component?: {id: string}, option?: (key, value) => void};
  lastItemClicked : string;
  
  constructor(private savedOverlaysService: SavedOverlaysService) {
    this.savedOverlaysService.notifyOverlayClosed$.subscribe(x => {
      this.currentOverlayToggleComponent.option('value',false);
    })
  }

  ngOnChanges(changes: SimpleChanges) {
    const keys = Object.keys(changes);
    if (keys.includes("overlaysForDrawing")) {
      if (this.currentOverlayToggleComponent) {
      }
    }
  }

  onToggleValueChanged(e, itemId) {
    const valueWasChangedByUser = (itemId && itemId === this.lastItemClicked);
    
    this.toggleInProgress = false;
    if (valueWasChangedByUser) {
      if (this.currentOverlayToggleComponent && this.currentOverlayToggleComponent !== e.component) {
        this.currentOverlayToggleComponent.option('value', false);
      }
      this.currentOverlayToggleComponent = e.component;

      this.showOverlayClicked.emit({ show: e.value, overlayId: itemId });
    }
  }

  onSelectionChanged(e) {
    if (this.toggleInProgress) {
      this.selectedKeys = this.selectedItem ? [this.selectedItem] : [];
    } else {
      if (this.selectedKeys.length < 1) {
        this.selectedItem = null;
      }

      if (e.addedItems.length > 0) {
        this.selectItem(e.addedItems[0]);
        this.selectedItem = e.addedItems[0];
      }

      if (e.removedItems.length > 0) {
        this.deselectItem(e.removedItems[0]);
      }
      this.selectedItemChanged.emit(this.selectedKeys.length > 0 ? this.selectedKeys[0] : null);
    }
  }

  selectItem(key) {
    this.selectedKeys = [key];
  }

  deselectItem(key) {
    this.selectedKeys = this.selectedKeys.filter((data) => {
      return data !== key;
    });
  }

  onToggleClick(e, itemId) {
    this.toggleInProgress = true;
    this.lastItemClicked = itemId;
  }

  deselectAll(){
    this.selectedKeys = [];
    this.selectedItem = null;
    this.currentOverlayToggleComponent?.option('value', false);
    this.currentOverlayToggleComponent = null;
  }
}
