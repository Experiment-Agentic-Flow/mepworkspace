import { Component, OnInit } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { map } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';

@Component({
  selector: 'mep-symbol-points-management',
  templateUrl: './symbol-points-management.component.html',
  styleUrls: ['./symbol-points-management.component.scss'],
})
export class SymbolPointsManagementComponent implements OnInit {
  selectedSymbolPointIds$;
  dataSource$;
  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.selectedSymbolPointIds$ = this.stateService.selectedSymbolPointIds$;
    this.dataSource$ = this.stateService.allSymbolPoints$.pipe(
      map((points) => {
        const sortedPoints = this.sortByName(points);

        return new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: sortedPoints,
          }),
          paginate: true,
          pageSize: 100,
        });
      })
    );
  }

  sortByName(points: SymbolPoint[]) {
    const pointsList = [...points];
    return pointsList.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));
  }

  onUpdateSymbolPoints = (IDs: string[]) => this.stateService.updateSelectedSymbolPointIds(IDs);
}
