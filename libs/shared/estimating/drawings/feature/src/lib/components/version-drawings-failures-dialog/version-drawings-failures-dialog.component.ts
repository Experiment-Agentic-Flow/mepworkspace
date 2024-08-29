import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-version-drawings-failures-dialog',
  templateUrl: './version-drawings-failures-dialog.component.html',
  styleUrls: ['./version-drawings-failures-dialog.component.scss'],
})
export class VersionDrawingsFailuresDialogComponent  {

  @Input() isVisible = false;
  @Output() closeClicked = new EventEmitter<boolean>();

  constructor() { }
  

  onCloseClicked() {    
    this.closeClicked.emit(false);
  }

  
}
