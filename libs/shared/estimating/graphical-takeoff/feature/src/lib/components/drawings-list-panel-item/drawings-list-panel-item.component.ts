import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-drawings-list-panel-item',
  templateUrl: './drawings-list-panel-item.component.html',
  styleUrls: ['./drawings-list-panel-item.component.scss'],
  standalone: false
})
export class DrawingsListPanelItemComponent {

  private _drawing: Drawing;
  @Input()
  set drawing(value: Drawing) {
    this._drawing = value;
    this.selectedStatus = this.drawing?.status;

    this.statusItems = [...this.allStatusItems];
    //This is to allow for the fact that the drawing status number is different to the index in the array
    this.selectedStatusItem = this.statusItems.find(x => x.id === this.drawing?.status);

    if (this.selectedStatusItem?.id !== StatusType.NewVersion) {
      this.statusItems = this.statusItems.filter(x => x.id !== StatusType.NewVersion);
    }
  }
  get drawing(): Drawing {
    return this._drawing;
  }

  @Input() activeDrawing: Drawing;
  @Input() detachedMode: boolean = false;
  @Input() index: number;
  @Output() setActiveDrawing = new EventEmitter<string>();
  @Output() openInDetachedWindow: EventEmitter<string> = new EventEmitter<string>();
  @Output() drawingStatusChanged: EventEmitter<{drawing: Drawing, newStatus: StatusType }> = new EventEmitter<any>();

  drawingSearchText = '';
  STATUS_NONE_COLOUR = '#CBCDD6';
  STATUS_IN_PROGRESS_COLOUR = '#FBAD26';
  STATUS_COMPLETED_COLOUR = '#006638';
  TRIMBLE_GRAY = '#252A2E';
  TRIMBLE_BLUE = '#0063A3';
  WHITE = '#FFFFFF';

  allStatusItems: Array<{id: StatusType, text: string, background: string, textColor: string}> = [];
  statusItems: Array<{id: StatusType, text: string, background: string, textColor: string}> = [];
  selectedStatus: number;
  selectedStatusItem: any;


  constructor(private translocoService: TranslocoService) {
    this.allStatusItems = [
      {
        id: StatusType.None,
        text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none'),
        background: this.STATUS_NONE_COLOUR,
        textColor: this.TRIMBLE_GRAY,
      },
      //this is here in the array, so that it is displayed second in the drop down even though it is 4th in the statusType enum
      {
        id: StatusType.NewVersion,
        text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.newVersion'),
        background: this.TRIMBLE_BLUE,
        textColor: this.WHITE,
      },
      {
        id: StatusType.InProgress,
        text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress'),
        background: this.STATUS_IN_PROGRESS_COLOUR,
        textColor: this.TRIMBLE_GRAY,
      },
      {
        id: StatusType.Complete,
        text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete'),
        background: this.STATUS_COMPLETED_COLOUR,
        textColor: this.WHITE,
      },
    ];
    
    this.statusItems = [...this.allStatusItems];
  }


  onOpenInDetachedWindow(drawingId: string) {
    this.openInDetachedWindow.emit(drawingId);
  }

  onSetActiveDrawing(drawingId: string) {
    this.setActiveDrawing.emit(drawingId);

  }

  onChange(e){
    this.selectedStatusItem = this.statusItems.find(x => x.id === e.id);
    this.drawingStatusChanged.emit({drawing: this.drawing, newStatus: e.id});
  }
}
