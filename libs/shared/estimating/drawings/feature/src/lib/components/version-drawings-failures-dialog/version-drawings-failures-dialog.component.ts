import { Component, EventEmitter, input, Input, Output } from '@angular/core';
import { DrawingVersioningFailure, DrawingVersioningResults } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-version-drawings-failures-dialog',
  templateUrl: './version-drawings-failures-dialog.component.html',
  styleUrls: ['./version-drawings-failures-dialog.component.scss'],
  standalone: false
})
export class VersionDrawingsFailuresDialogComponent  {

  @Input() drawingVersioningResults: DrawingVersioningResults;
  @Input() isVisible = false;
  @Output() closeClicked = new EventEmitter<boolean>();
  @Output() retryClicked = new EventEmitter<boolean>();

  constructor() { }
  

  onCloseClicked(e) {    
    this.closeClicked.emit(false);
  }

  onRetryClicked(){
    this.retryClicked.emit(false);
  }
  
}
