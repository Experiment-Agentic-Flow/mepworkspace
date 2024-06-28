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
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[]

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
  }

  onNewDrawingLinkClicked(e: ExtendedDrawing) {
    if (this.selectedCurrentDrawing) {   
      const selectedNewDrawing = e;
      this.addLinkedDrawingItem(this.selectedCurrentDrawing, selectedNewDrawing);
    }
  }

  addLinkedDrawingItem(currentDrawing: Drawing, newDrawing: ExtendedDrawing){
    const arrowRight = '\u2B9E';

    this.selectedLinkedDrawings.push({ 
      currentDrawing: currentDrawing,
      newDrawing: newDrawing,                
      drawingNamesTooltip: currentDrawing.name + '  ' + arrowRight + '  ' + newDrawing.name,
      showUnlinkButton: false
    });

    this.selectedDrawings.splice(this.selectedDrawings.indexOf(currentDrawing), 1);
    this.availableNewDrawings.splice(this.availableNewDrawings.findIndex((item) => item.id === newDrawing.id), 1);
    this.selectedCurrentDrawing = null;
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();    
    newDrawing.showLinkButton = false;
   }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
