import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { DrawingOverlay } from "@hcworkspace/shared/estimating/drawings/model";

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent {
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
  currentOverlayToggleComponent: { component?: {id: string}, option?: (key: string, value?: boolean) => boolean};
  lastItemClicked : string;
  currentToggledOnId : string;  

  constructor(private savedOverlaysService: SavedOverlaysService) {

    // this gets invoked, at minimum, when the user clicks the Close Overlay button on the Alert that appears above the drawing window
    this.savedOverlaysService.notifyOverlayClosed$.subscribe(x => {
      if (this.getCurrentOverlayToggleState()) {
        this.setCurrentOverlayToggleState(false);
        this.showOverlayClicked.emit({ show: false, overlayId: this.currentToggledOnId });
        this.currentToggledOnId = undefined;
      }
    })
  }

  // DevExtreme 'switch' does seem to initialize from a value property binding, but it does not seem to respond to 
  // value property binding *changes*, so we talk to it directly.
  setCurrentOverlayToggleState(state: boolean) {
    if (this.currentOverlayToggleComponent?.option)
      this.currentOverlayToggleComponent.option('value', state);
  }

  // DevExtreme 'switch' does seem to initialize from a value property binding, but it does not seem to respond to 
  // value property binding *changes*, so we talk to it directly.
  getCurrentOverlayToggleState(): boolean {
    let state = false;
    if (this.currentOverlayToggleComponent?.option)
      state = this.currentOverlayToggleComponent.option('value');

    return state;
  }

  onToggleValueChanged(e, itemId) {
    const valueWasChangedByUser = (itemId && itemId === this.lastItemClicked);
    
    this.toggleInProgress = false;
    if (valueWasChangedByUser) {
      if (this.currentOverlayToggleComponent && this.currentOverlayToggleComponent !== e.component) {
        this.setCurrentOverlayToggleState(false);
      }

      this.currentOverlayToggleComponent = e.component;
      if (this.getCurrentOverlayToggleState()) {
        this.currentToggledOnId = itemId;
      } else {
        this.currentToggledOnId = undefined;
      }
      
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
    this.setCurrentOverlayToggleState(false);
    this.currentOverlayToggleComponent = null;
  }
}
