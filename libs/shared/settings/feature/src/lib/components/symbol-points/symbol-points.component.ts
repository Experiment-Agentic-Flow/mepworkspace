import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { DxSelectBoxModule, DxListModule } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-symbol-points-management',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit, OnDestroy {
  symbolPoints$: Observable<SymbolPoint[]>;
  selectedSymbolPointIds: string[];
  symbolPoints: SymbolPoint[];
  symbolPointsDataSource: DataSource;
  alive = true;
  constructor(private stateService: StateService) {}
  
  ngOnInit() {
    this.stateService.loadSelectedSymbolPointIds();
    this.symbolPoints$ = this.stateService.allSymbolPoints$;
    this.stateService.selectedSymbolPointIds$.pipe(takeWhile(() => this.alive)).subscribe(selectedSymbolPointIds => {
      this.selectedSymbolPointIds = selectedSymbolPointIds;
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
  onUpdateSymbolPoints(IDs: string[]){
    this.stateService.updateSelectedSymbolPointIds(IDs);
  };

  ngOnDestroy(){
    this.alive = false;
  }
}