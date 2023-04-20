import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SavedOverlaysService } from '../../services/saved-overlays.service';

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent {
  @Input() overlaysForDrawing: any[];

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
  currentOverlay;
  lastItemClicked;
  
  constructor(private savedOverlaysService: SavedOverlaysService) {
    this.savedOverlaysService.notifyOverlayClosed$.subscribe(x => {
      this.currentOverlay.option('value',false);
    })
  }

  useAsBackgroundClicked(e, itemId) {
    this.toggleInProgress = false;
    if (this.currentOverlay && this.currentOverlay !== e.component) {
      this.currentOverlay.option('value', false);
    }
    this.currentOverlay = e.component;

    // Only emit when it's the actual item that was clicked, not when the toggle is changed programatically
    if (itemId && itemId === this.lastItemClicked) {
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

  onDeleteClicked() {
    this.deleteClicked.emit(this.selectedKeys[0]);
  }

  onExportOverlayClicked() {
    this.exportOverlayClicked.emit();
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }
  
  deselectAll(){
    this.selectedKeys = [];
    this.selectedItem = null;
    this.currentOverlay?.option('value', false);
    this.currentOverlay = null;
  }
}
