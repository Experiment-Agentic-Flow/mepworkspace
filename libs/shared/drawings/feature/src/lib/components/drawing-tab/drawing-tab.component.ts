import { Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import { DrawingListModel} from '@hcworkspace/shared/drawings/feature';
import { FileUploadedEvent, FileUploadErrorEvent} from '@hcworkspace/shared/drawings/feature';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})
export class DrawingTabComponent implements OnInit{
  @ViewChild(NgSelectComponent) drawingsSelect: NgSelectComponent;
  @Input() allScales: any[] = [];
  @Input() drawings: any[];
  @Input() drawingsAndConversions: any[];
  @Input() uploadHeaders;
  @Input() uploadUrl;
  @Input() isDisabled = false;
  @Input() selectedDrawing: any;
  @Output() drawingSearchChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() deleteDrawing: EventEmitter<DrawingListModel> = new EventEmitter<DrawingListModel>();
  @Output() fileUploadComplete: EventEmitter<any> = new EventEmitter<any>();
  @Output() fileUploadError: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();

  drawingSearchText;
  isUploadDrawingModalVisible = false;
  showLiveCountFeatures = false;
  enableNewScales$ = this.stateService.enableNewScales$;
  enableNewDrawingList$ = this.stateService.enableNewDrawingList$;

  constructor( private translocoService: TranslocoService, private stateService: StateService){
  }

  ngOnInit() {
    this.stateService.lcFeatures$.pipe(take(1)).subscribe((lcFeatures) => {
      this.showLiveCountFeatures = lcFeatures;
    });
  }

  getScaleStringById(scaleId){
    const foundScale = this.allScales.find(x => x.id === scaleId);
    if (foundScale) {
      return foundScale.name;
    }
    return this.translocoService.translate('takeoff.drawingScale.noScale');
  }

    onDeleteClicked(item, $event){
    const drawing : DrawingListModel = item;
    this.deleteDrawing.emit(drawing);
    $event.stopPropagation();
  }

  onSelectedDrawingChanged(newSelection) {
    // Note sometimes this method runs more than once for any drawing selection. This is because after emitting the selection action
    // we close the dropdown and clear any search text, which causes the drawing list to be reprocessed and triggers this change method again

    // And because it's possible for a user to filter the list to where the currently selected drawing is removed from the list
    // we should always check if the newly selected drawing is in the current filtered list before we emit the selection action
    if (this.drawings.some(drawing => drawing.id === newSelection.id)) {
      this.selectedDrawingChanged.emit(newSelection);
    }
  }

  handleFileUploadComplete(event: FileUploadedEvent<{ convertId: string }>) {
    this.fileUploadComplete.emit(event);
  }

  handleFileUploadError(event: FileUploadErrorEvent) {
    this.fileUploadError.emit(event)
  }

  openUploadModal = () => {
    this.isUploadDrawingModalVisible = true;
  }

  closeUploadModal(e) {
    this.isUploadDrawingModalVisible = false;
  }

  handleDrawingSearch(searchText) {
    this.drawingSearchText = searchText;
    this.drawingSearchChanged.emit(searchText);
  }

  clearDrawingSearch() {
    this.drawingSearchText = "";
    this.drawingSearchChanged.emit("");
  }

  onCloseDrawingSelect() {
    if ( this.isUploadDrawingModalVisible ) {
      // Don't close the drawing dropdown after upload dialog closes (this also avoids resetting search text)
      // This is a total hack but the upload dialog should be going away and replaced with a new upload solution
      this.drawingsSelect.open();
    }
    else {
      if ( this.drawingSearchText !== "" ) {
        this.clearDrawingSearch();
      }
    }
  }
}
