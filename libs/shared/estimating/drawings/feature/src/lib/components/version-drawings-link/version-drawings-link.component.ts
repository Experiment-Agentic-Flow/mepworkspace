import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { add } from 'date-fns';
import { Subject, takeUntil } from 'rxjs';
import { ExtendedDrawing } from '../../models/extended-drawing';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent implements OnInit{
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[]; 
  private unsubscribe$ = new Subject<void>();
  
  selectedCurrentDrawing: Drawing;
  newDrawingSelected: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[]
  currentRowHovered: ExtendedDrawing;

  constructor( private drawingsFacade: DrawingsFacade,) {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "1";
    this.drawingsSelectedOfQuantity = "10";
  }

  ngOnInit(): void {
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
      !!this.currentRowHovered ? this.currentRowHovered.showLinkButton = false : null;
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
    }    
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
