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
  
  selectedCurrentDrawing: CurrentDrawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];
  availableNewDrawings: ExtendedDrawing[];
  allCurrentDrawings: CurrentDrawing[];
  availableCurrentDrawings: CurrentDrawing[];

  constructor( private drawingsFacade: DrawingsFacade,) {
  }

  ngOnInit(): void {
    this.drawingsSelectedQuantity = "0";
    this.drawingsSelectedOfQuantity = this.selectedDrawings?.length.toString();
    this.allCurrentDrawings = this.selectedDrawings ? this.selectedDrawings.map(drawing => { return {...drawing, removed: false } as CurrentDrawing}) : [];
    this.availableCurrentDrawings = [...this.allCurrentDrawings];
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

  onCurrentDrawingSelected(e: CurrentDrawing) {
    this.selectedCurrentDrawing = e;
  }

  onNewDrawingLinkClicked(e: ExtendedDrawing) {
    if (this.selectedCurrentDrawing) {   
      const selectedNewDrawing = e;
      this.addLinkedDrawingItem(this.selectedCurrentDrawing, selectedNewDrawing);      
    }
  }

  onUnlinkDrawingsClicked(e: LinkedDrawingItem) {
    const currentDrawing = e.currentDrawing as CurrentDrawing;
    this.selectedLinkedDrawings = this.selectedLinkedDrawings.filter(ldi => ldi.currentDrawing.id !== e.currentDrawing.id);
    currentDrawing.removed = false;
    this.availableCurrentDrawings = this.allCurrentDrawings.filter(d => !d.removed);
    this.availableNewDrawings = [...this.availableNewDrawings, e.newDrawing as ExtendedDrawing];
  }  

  addLinkedDrawingItem(currentDrawing: CurrentDrawing, newDrawing: ExtendedDrawing){
    const arrowRight = '\u2B9E';

    this.selectedLinkedDrawings.push({ 
      currentDrawing: currentDrawing,
      newDrawing: newDrawing,                
      drawingNamesTooltip: currentDrawing.name + '  ' + arrowRight + '  ' + newDrawing.name,
      showUnlinkButton: false
    });

    let indexCurrent = this.availableCurrentDrawings.indexOf(currentDrawing);
    
    currentDrawing.removed = true;
    this.availableCurrentDrawings = this.allCurrentDrawings.filter(d => !d.removed);
    this.availableNewDrawings.splice(this.availableNewDrawings.findIndex((item) => item.id === newDrawing.id), 1);
    this.selectedCurrentDrawing = this.getDrawingByIndex(this.availableCurrentDrawings, indexCurrent); // keep selection so user can move through drawings
    this.drawingsSelectedQuantity = this.selectedLinkedDrawings.length.toString();    
    newDrawing.showLinkButton = false;
  }

  getDrawingByIndex(drawings: CurrentDrawing[], index: number): CurrentDrawing {
    let drawing: CurrentDrawing = null;
    if (drawings.length) {
      // if off the end, pick the last
      if (index >= drawings.length) {
        index = drawings.length - 1;
      }
      
      drawing = drawings[index];
    }

    return drawing;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}

// In order to preserve the order of the left panel items through linking and unlinking, we remember the way the dialog recieves the original list of drawings
// and maintain a removed flag so we can restore removed items easily to their original position
export interface CurrentDrawing extends Drawing {
  removed: boolean;
}