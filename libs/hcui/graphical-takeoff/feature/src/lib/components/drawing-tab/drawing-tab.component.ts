import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/hcui/drawings/feature';
import { NgSelectComponent } from '@ng-select/ng-select';
import { fromEvent} from 'rxjs';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})
export class DrawingTabComponent implements OnInit {
  @ViewChild('drawingsDropDown') drawingsDropDown: NgSelectComponent;
  @Input() drawings: any[];
  @Input() uploadHeaders;
  @Input() uploadUrl;
  @Output() fileUploadComplete: EventEmitter<any> = new EventEmitter<any>();
  @Output() fileUploadError: EventEmitter<any> = new EventEmitter<any>();

  selectedDrawingId$;
  allScales = [];
  alive = true;
  selectedDrawing;
  popupUploadDrawingVisible = false;
  isOpen = false;

  constructor(private drawingsFacade: DrawingsFacade) {

    drawingsFacade.selectedDrawing$.subscribe(drawing => this.selectedDrawing = drawing);

    this.drawingsFacade.allScales$
      .pipe(takeWhile(() => this.alive))
      .subscribe(scales => this.allScales = scales);
  }

  ngOnInit() {
    fromEvent(document.querySelector('.ng-arrow-wrapper'), 'click')
      .pipe(takeWhile(() => this.alive))
      .subscribe(event => {
        this.isOpen = !this.isOpen;
        console.log('fromEvent- isOpen = ', this.isOpen);
        // if (this.drawingsDropDown.isOpen) {
        //   this.drawingsDropDown.close();
        // }
      });
  }

  getScaleStringById(scaleId) {
    let foundScale = this.allScales.find(x => x.id == scaleId);
    if(foundScale) {
      return foundScale.name;
    }
    return "No Scale";
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onOpenUploadModal = () => this.popupUploadDrawingVisible = true;

  handleFileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.fileUploadComplete.emit(event);
  }

  handleFileUploadError(event: FileUploadErrorEvent) {
    this.fileUploadError.emit(event)
  }
  //
  // public toggleOpen(){
  //   this.isOpen = true;
  //   console.log(this.isOpen);
  // }
  public openDropDown(){
    console.log('I am open');
    this.drawingsDropDown.isOpen = true;
  }

  public closeDropDown(){
    console.log('I am closed');
    this.drawingsDropDown.isOpen = false;
  }

  public handleUploadStarted(event){
    event.preventDefault();
    console.log('upload started. file open dialog should be open');
  }
}
