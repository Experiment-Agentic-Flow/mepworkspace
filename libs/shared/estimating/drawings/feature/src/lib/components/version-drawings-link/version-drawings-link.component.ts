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
  
  selectedDrawing: Drawing;
  newDrawingSelected: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[]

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

  onDrawingSelected(e: Drawing) {
    this.selectedDrawing = e;
    this.addLinkedDrawingItem();
  }

  onNewDrawingSelected(e: Drawing) {
    if (this.selectedDrawing) {   
      this.newDrawingSelected = e;
      this.addLinkedDrawingItem();
    }
  }

  addLinkedDrawingItem(){
    if (this.selectedDrawing && this.newDrawingSelected) {
      this.selectedLinkedDrawings.push({
        currentDrawing: this.selectedDrawing,
        newDrawing: this.newDrawingSelected,
      });

      this.selectedDrawings.splice(this.selectedDrawings.indexOf(this.selectedDrawing), 1);
      this.availableNewDrawings.splice(this.availableNewDrawings.findIndex((item) => item.id === this.newDrawingSelected.id), 1);
      this.selectedDrawing = null;
      this.newDrawingSelected = null;
    }    
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
