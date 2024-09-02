import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-version-drawings-failures-dialog',
  templateUrl: './version-drawings-failures-dialog.component.html',
  styleUrls: ['./version-drawings-failures-dialog.component.scss'],
})
export class VersionDrawingsFailuresDialogComponent  {

  @Input() isVisible = false;
  @Output() closeClicked = new EventEmitter<boolean>();

  items = [
    { id: 1, text: 'Item 1' },
    { id: 2, text: 'Item 2' },
    { id: 3, text: 'Item 3' },
  ];

  constructor() { }
  

  onCloseClicked(e) {    
    this.closeClicked.emit(false);
  }

  retryFailedVersions(){

  }
  
}
