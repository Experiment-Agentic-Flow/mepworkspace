import { Component, OnDestroy, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { DxSelectBoxModule, DxListModule } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { SymbolPoint} from '@hcworkspace/shared/symbol-points/data-access';
@Component({
  selector: 'mep-symbol-points',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit, OnDestroy {
  symbolPoints$: Observable<SymbolPoint[]>;
  selectedSymbolPoints: string[];
  symbolPoints:SymbolPoint[];
  symbolPointsDataSource: DataSource;
  alive = true;
  constructor(private stateService: StateService) {}
  
  ngOnInit() {
    this.stateService.loadSelectedSymbolPointIds();
    this.symbolPoints$ = this.stateService.allSymbolPoints$;
    this.stateService.selectedSymbolPointIds$.pipe(takeWhile(() => this.alive)).subscribe(selectedSymbolPoints => {
      this.selectedSymbolPoints = selectedSymbolPoints;
    });
    this.stateService.allSymbolPoints$.pipe(takeWhile(() => this.alive)).subscribe(symbolPoints => {
      this.symbolPoints = symbolPoints;
      this.symbolPointsDataSource = new DataSource({
        store: new ArrayStore({
            key: "id",
            data: this.symbolPoints
        }),
        paginate: true,
        pageSize: 100
      });
    });
  };
  
  // for updating symbol points
  onUpdateSymbolPoints(){
    this.stateService.updateSelectedSymbolPointIds(this.selectedSymbolPoints);
  };

  onCheckboxChange(symbolPoint){
    if(symbolPoint?.removedItems?.length){
      const symbolPointIndex = this.selectedSymbolPoints.findIndex((id) => id === symbolPoint.removedItems[0].id);
      if(symbolPointIndex !== -1){
        this.selectedSymbolPoints.splice(symbolPointIndex, 1);
      }
    }else if(symbolPoint?.addedItems?.length){
      this.selectedSymbolPoints.push(symbolPoint.addedItems[0].id);
    }   
  };

  ngOnDestroy(){
    this.alive = false;
  }
}