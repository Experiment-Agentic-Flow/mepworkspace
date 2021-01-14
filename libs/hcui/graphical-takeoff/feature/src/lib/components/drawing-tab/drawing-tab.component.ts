import { Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import { FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/hcui/drawings/feature';
import { NgSelectComponent } from '@ng-select/ng-select';
import { DrawingListModel } from 'libs/hcui/drawings/feature/src/lib/components/drawing-list/drawing-list.model';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})
export class DrawingTabComponent implements OnInit {
  @ViewChild(NgSelectComponent) drawingsDropDown: NgSelectComponent;
  @Input() drawings: any[];
  @Input() allScales: any[] = [];
  @Input() selectedDrawing: any;
  @Input() uploadHeaders;
  @Input() uploadUrl;
  @Output() fileUploadComplete: EventEmitter<any> = new EventEmitter<any>();
  @Output() fileUploadError: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() deleteDrawing: EventEmitter<DrawingListModel> = new EventEmitter<DrawingListModel>();

  selectedDrawingId$;

  popupUploadDrawingVisible = false;
  isOpen = undefined;

  constructor() {}

  ngOnInit() {}

  getScaleStringById(scaleId) {
    let foundScale = this.allScales.find(x => x.id == scaleId);
    if(foundScale) {
      return foundScale.name;
    }
    return "No Scale";
  }

  onDeleteClicked(item, $event){
    const drawing : DrawingListModel = item;
    this.deleteDrawing.emit(drawing);
    $event.stopPropagation();
  }

  onSelectedDrawingChanged($event) {
    this.selectedDrawingChanged.emit($event);
  }

  onOpenUploadModal = () => {
    this.popupUploadDrawingVisible = true;
    this.isOpen = true;
  }

  handleFileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.fileUploadComplete.emit(event);
  }

  handleFileUploadError(event: FileUploadErrorEvent) {
    this.fileUploadError.emit(event)
  }

  onCloseUploadModal = () => {
    this.isOpen = undefined;

    setTimeout(() => this.drawingsDropDown.open());
  }
}
