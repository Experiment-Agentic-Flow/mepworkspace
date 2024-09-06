import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DrawingVersioningFailure } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-version-drawings-failures-dialog',
  templateUrl: './version-drawings-failures-dialog.component.html',
  styleUrls: ['./version-drawings-failures-dialog.component.scss'],
})
export class VersionDrawingsFailuresDialogComponent  {

  @Input() failures: DrawingVersioningFailure[] = [];
  @Input() isVisible = false;
  @Output() closeClicked = new EventEmitter<boolean>();

  constructor() { }
  

  onCloseClicked(e) {    
    this.closeClicked.emit(false);
  }

  retryFailedVersions(){

  }
  
}
