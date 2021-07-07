import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-symbol-points',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit {
  // symbolPoints$: Observable<any[]>;
  selectedSymbolPoints: any = [];
  symbolPoints:any = [];
  // selectedSymbolPoints$: Observable<any[]>;
  constructor(
    // private settingsFacade: SharedSettingsFacade,
    private stateService: StateService
  ) { }

  ngOnInit() {
    // this.stateService.loadAllSymbolPoints();
    this.stateService.loadSelectedSymbolPoints();
    // this.symbolPoints$ = this.stateService.allSymbolPoints$
    this.stateService.allSymbolPoints$.subscribe(symbolPoints => {
      this.symbolPoints = symbolPoints;
    });
    // this.selectedSymbolPoints$ = this.stateService.selectedSymbolPoints$;
    this.stateService.selectedSymbolPoints$.subscribe(selectedSymbolPoints => {
      this.selectedSymbolPoints = selectedSymbolPoints;
      this.updateSymbolPointsSelection();
    });
  };
  
  // for updating symbol points
  onUpdateSymbolPoints($event){
    this.stateService.updateSelectedSymbolPoints(this.selectedSymbolPoints);
  };

  updateSymbolPointsSelection(){
    if(this.symbolPoints.length){
      this.symbolPoints.forEach((symbolPoint) => {
        this.selectedSymbolPoints.forEach((selectedId: string) => {
            if(selectedId == symbolPoint.id){
              symbolPoint.isChecked = true;
            }
        });
      });
    }
  }

  onCheckboxChange(symbolPoint){
    if(symbolPoint.isChecked){
      this.selectedSymbolPoints.forEach((selectedSymPoint, i , arr) => {
        if(selectedSymPoint == symbolPoint.id){
          arr.splice(i,1);
        }
      });
    }else{
      this.selectedSymbolPoints.push(symbolPoint.id);
    }
  };
}