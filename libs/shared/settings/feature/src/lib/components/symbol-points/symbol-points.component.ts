import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { map } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-symbol-points-management',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit {
  selectedSymbolPointIds$;
  selectedSymbolPointIds: string[];
  symbolPoints: SymbolPoint[];
  symbolPointsDataSource: DataSource;
  dataSource$;
  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.selectedSymbolPointIds$ = this.stateService.selectedSymbolPointIds$;
    this.dataSource$ = this.stateService.allSymbolPoints$.pipe(
      map(points => new DataSource({
        store: new ArrayStore({
          key: "id",
          data: points
        }),
        paginate: true,
        pageSize: 100
      })
      )
    )
  };

  onUpdateSymbolPoints = (IDs: string[]) => this.stateService.updateSelectedSymbolPointIds(IDs);
}