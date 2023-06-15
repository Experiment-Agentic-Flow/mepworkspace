import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { DrawingOverlay } from "@hcworkspace/shared/estimating/drawings/model";

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent implements OnChanges {
  @Input() overlaysForDrawing: DrawingOverlay[];
  @Output() selectedItemChanged = new EventEmitter<DrawingOverlay>();
  @Output() compareDrawingClicked = new EventEmitter();
  @Output() showOverlayClicked = new EventEmitter<{ show: boolean; overlayId: string }>();
  
  selectedItem: DrawingOverlay;
  selectedKeys: DrawingOverlay[] = [];
  toggleInProgress = false;
  currentOverlayToggleComponent: { component?: {id: string}, option?: (key: string, value?: boolean) => boolean};
  lastItemClicked : string;
  currentToggledOnId : string;  

  constructor(private savedOverlaysService: SavedOverlaysService) {

    // this gets invoked, at minimum, when the user clicks the Close Overlay button on the Alert that appears above the drawing window
    this.savedOverlaysService.notifyOverlayClosed$.subscribe(x => {
      this.resetActiveOverlay();  
    })
  }

  ngOnChanges(changes: SimpleChanges) {
    const nameof = <T>(name: keyof T) => name as string;
    const fieldName = nameof<SavedOverlaysComponent>("overlaysForDrawing");
    const change = changes[fieldName];

    if (change && ! change.firstChange) {
      const previousValue = change.previousValue as DrawingOverlay[];
      const currentValue = change.currentValue as DrawingOverlay[];
      const idsPrevious = previousValue ? previousValue.map(ol => ol.id).join() : "";
      const idsCurrent = currentValue ? currentValue.map(ol => ol.id).join(): "";

      if (idsPrevious != idsCurrent) {
        if (this.currentToggledOnId && Array.isArray(currentValue) && currentValue.find(ol => ol.id === this.currentToggledOnId)) {
          // the current turned on overlay is also in the new list of overlays
        } else {
            // the list of overlays actually changed (it's not just that a copy of the array was sent, or some settings on the overlays changed)
          this.resetActiveOverlay();
        }  
      }
    }
  }

  resetActiveOverlay() {
    if (this.getCurrentOverlayToggleState()) {
      // make sure we know that this is not a user click
      this.lastItemClicked = undefined;
      
      this.setCurrentOverlayToggleState(false);
      this.showOverlayClicked.emit({ show: false, overlayId: this.currentToggledOnId });
      this.currentToggledOnId = undefined;
    }  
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

  onSelectionChanged(e: { addedItems: DrawingOverlay[], removedItems: DrawingOverlay[]}) {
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

  selectItem(key: DrawingOverlay) {
    this.selectedKeys = [key];
  }

  deselectItem(key: DrawingOverlay) {
    this.selectedKeys = this.selectedKeys.filter((data) => {
      return data !== key;
    });
  }

  onToggleClick(e, itemId: string) {
    this.toggleInProgress = true;
    this.lastItemClicked = itemId;
  }

  deselectAll(){
    this.lastItemClicked = undefined;
    this.currentToggledOnId = undefined;
    
    this.selectedKeys = [];
    this.selectedItem = null;
    this.setCurrentOverlayToggleState(false);
    this.currentOverlayToggleComponent = null;
  }
}
