import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-drawing-upload-progress',
  templateUrl: './drawing-upload-progress.component.html',
  styleUrls: ['./drawing-upload-progress.component.scss'],
})
export class DrawingsUploadProgressComponent {

  currentProgressStyle = "";
  _drawingsToUpload = 0;
  _drawingsUploaded = 0
 
  
  @Input() 
  set drawingsToUpload(value: number) {
    this._drawingsToUpload = value;
    this.setProgressStyle();
  }

  @Input() 
  set drawingsUploaded(value: number) {
    this._drawingsUploaded = value;
    this.setProgressStyle();
  };
 
  constructor() { }
  

  setProgressStyle() {
    const percentageCompleted = this._drawingsUploaded / this._drawingsToUpload * 100;
    this.currentProgressStyle = `conic-gradient(#0063A3 ${percentageCompleted * 3.6}deg, #ededed 0deg)`;
  }

  
  
}
