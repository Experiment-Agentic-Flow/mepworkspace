import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject, takeUntil } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[]; 
  unsubscribe$ = new Subject<void>();
  
  selectedCurrentDrawing: Drawing;
  newDrawingSelected: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[]
  currentRowHovered: ExtendedDrawing;

  constructor( private drawingsFacade: DrawingsFacade,) {
  }

  ngOnInit(): void {
    this.drawingsSelectedQuantity = "0";
    this.drawingsSelectedOfQuantity = this.selectedDrawings?.length.toString();

    this.drawingsFacade.currentActiveDrawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((currentActiveDrawings) => {
      const updatedDrawingsList: ExtendedDrawing[] = currentActiveDrawings.filter((activeDrawing) => {
        return activeDrawing.isDigitalDrawing 
        && !activeDrawing.hasAnnotations
        && !this.selectedDrawings.some(selectedDrawing => selectedDrawing.id === activeDrawing.id);
      }).map((drawing) => {
        return {...drawing, showLinkButton: false}
      });

      this.availableNewDrawings = [...updatedDrawingsList];
    });
  }

  cancelClicked() {
    this.close.emit();
  }

  onCurrentDrawingSelected(e: Drawing) {
    this.selectedCurrentDrawing = e;
    this.addLinkedDrawingItem();
  }

  onNewDrawingSelected(e: Drawing) {
    if (this.selectedCurrentDrawing) {   
      this.newDrawingSelected = e;
      this.addLinkedDrawingItem();
    }
  }

  onNewVersionRowHover(newDrawingRowData: ExtendedDrawing) {
    if (newDrawingRowData && this.selectedCurrentDrawing){
      if (this.currentRowHovered)
      {
        //Make sure the current row's link is hidden before showing a link button on a different row
        this.currentRowHovered.showLinkButton = false;
      }
      
      newDrawingRowData.showLinkButton = true;
      this.currentRowHovered = newDrawingRowData;
    }
  }

  addLinkedDrawingItem(){
    if (this.selectedCurrentDrawing && this.newDrawingSelected) {
      this.selectedLinkedDrawings.push({
        currentDrawing: this.selectedCurrentDrawing,
        newDrawing: this.newDrawingSelected,
      });

      this.selectedDrawings.splice(this.selectedDrawings.indexOf(this.selectedCurrentDrawing), 1);
      this.availableNewDrawings.splice(this.availableNewDrawings.findIndex((item) => item.id === this.newDrawingSelected.id), 1);
      this.selectedCurrentDrawing = null;
      this.newDrawingSelected = null;
      this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();    
    }    
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
