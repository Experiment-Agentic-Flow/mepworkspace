import { Injectable } from "@angular/core";
import { DrawingsFacade } from "@hcworkspace/drawings";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable({ providedIn: 'root' })
export class NavigationService {
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;  

  constructor(private drawingsFacade: DrawingsFacade) {
    this.menuItems$ = drawingsFacade.allDrawings$.pipe(
      map(drawings => [
        { text: 'Drawings', link: '/drawings', dataTest: 'drawings-link' },
        { text: 'Systems', link: '/picklist', dataTest: 'systems-link'},
        { text: 'Takeoff', link: drawings.filter(x=> x.isPhysicalDrawing).length === 0 ? '/ticksheet' : '/takeoff' , dataTest: 'takeoff-link' },
        { text: 'Summary', link: '/summary', dataTest:  'summary-link' },
        { text: 'Closeout', link: '/closeout' , dataTest: 'closeout-link' }       
      ])
    );
  }  
}