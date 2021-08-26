import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { map } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-symbol-points-management',
  templateUrl: './symbol-points-management.component.html',
  styleUrls: ['./symbol-points-management.component.scss']
})
export class SymbolPointsManagementComponent implements OnInit {
  selectedSymbolPointIds$;
  dataSource$;
  enableSymbolPointsFeature$: Observable<boolean>
  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.enableSymbolPointsFeature$ = this.stateService.enableSymbolPointsFeature$;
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