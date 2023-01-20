import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent implements OnInit {
  @Input() savedOverlays: []

  @Output() compareDrawingClicked = new EventEmitter();

  selectedItem;
  selectedKeys = [];
  toggleInProgress = false;

  
  constructor() {
  }

  ngOnInit() {
    
  }

  useAsBackgroundClicked(e){
    this.toggleInProgress = false;
  }

  onSelectionChanged(e){
    if (this.toggleInProgress){
      this.selectedKeys = this.selectedItem ? [this.selectedItem] : [];
    }
    else{
      console.log(e);

      if (this.selectedKeys.length < 1){
        this.selectedItem = null;
      }

      if (e.addedItems.length > 0){
        this.selectItem(e.addedItems[0]);
        this.selectedItem = e.addedItems[0];
      }

      if (e.removedItems.length > 0){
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

  onToggleClick(e){
    this.toggleInProgress = true;
    e.stopPropagation();
  }

  onDeleteClicked(){

  }

  onExportOverlayClicked(){

  }

  onCompareDrawingsButtonClicked(){
    this.compareDrawingClicked.emit();
  }
}
