import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent implements OnInit {
  @Input() savedOverlays: []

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

      if (e.addedItems.length > 0 && e.addedItems[0] !== this.selectedItem){
        this.deselectItem(this.selectedItem);
        this.selectedItem = e.addedItems[0];
      }

      


    }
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

 
}
