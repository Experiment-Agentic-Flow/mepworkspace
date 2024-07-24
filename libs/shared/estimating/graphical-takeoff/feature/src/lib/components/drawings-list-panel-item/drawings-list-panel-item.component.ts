import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { importLayersFromLayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-drawings-list-panel-item',
  templateUrl: './drawings-list-panel-item.component.html',
  styleUrls: ['./drawings-list-panel-item.component.scss'],
})
export class DrawingsListPanelItemComponent implements OnInit  {
  @Input() drawing: Drawing;
  @Input() activeDrawing: Drawing;
  @Input() detachedMode: boolean = false;
  @Input() index: number;
  @Output() setActiveDrawing = new EventEmitter<string>(); 
  @Output() openInDetachedWindow: EventEmitter<string> = new EventEmitter<string>(); 

  drawingSearchText = '';
  STATUS_NONE_COLOUR = '#CBCDD6';
  STATUS_IN_PROGRESS_COLOUR = '#FBAD26';
  STATUS_COMPLETED_COLOUR = '#006638';
  TRIMBLE_GRAY = '#252A2E';
  TRIMBLE_BLUE = '#0063A3';
  WHITE = '#FFFFFF';

  statusItems = [
   {
      id: 0,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none'),
      background: this.STATUS_NONE_COLOUR,
      textColor: this.TRIMBLE_GRAY,
    },
    {
      id: 1,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress'),
      background: this.STATUS_IN_PROGRESS_COLOUR,
      textColor: this.TRIMBLE_GRAY,
    },
    {
      id: 2,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete'),
      background: this.STATUS_COMPLETED_COLOUR,
      textColor: this.WHITE,
    },
    {
      id: 3,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.newVersion'),
      background: this.TRIMBLE_BLUE,
      textColor: this.WHITE,
    }
  ];

  selectedStatus = this.statusItems[0].id;
  

  constructor(   
    private translocoService: TranslocoService
  ) { }

  ngOnInit(): void {
  }

  onOpenInDetachedWindow(drawingId: string) {
    this.openInDetachedWindow.emit(drawingId);
  }
  
  onSetActiveDrawing(drawingId: string) {
    this.setActiveDrawing.emit(drawingId);
   
  }

  onChange(e){

  }

  onClose(){

  }
}
