import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-symbol-points',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit {
  symbolPoints$: Observable<any[]>;
  selectedSymbolPoints: any = [];
  symbolPoints:any = [];
  selectedSymbolPointIds$: Observable<any[]>;
  constructor(
    private stateService: StateService
  ) { }

  ngOnInit() {
    this.stateService.loadSelectedSymbolPointIds();
    this.symbolPoints$ = this.stateService.allSymbolPoints$;
    this.stateService.allSymbolPoints$.subscribe(symbolPoints => {
      this.symbolPoints = symbolPoints;
    });
    this.stateService.selectedSymbolPointIds$.subscribe(selectedSymbolPoints => {
      this.selectedSymbolPoints = selectedSymbolPoints;
    });
  };
  
  // for updating symbol points
  onUpdateSymbolPoints($event){
    this.stateService.updateSelectedSymbolPointIds(this.selectedSymbolPoints);
  };

  onCheckboxChange(symbolPoint){
    const symbolPointIndex = this.selectedSymbolPoints.findIndex((id) => id === symbolPoint.id);
    if (symbolPointIndex !== -1) {
      this.selectedSymbolPoints.splice(symbolPointIndex, 1);
    } else {
      this.selectedSymbolPoints.push(symbolPoint.id);
    }
  };
}