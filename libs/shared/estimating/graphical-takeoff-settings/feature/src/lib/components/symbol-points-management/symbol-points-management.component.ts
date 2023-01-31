import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { map } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { FabricExtensionsService } from '@hcworkspace/shared/canvas-framework/util';

@Component({
  selector: 'mep-symbol-points-management',
  templateUrl: './symbol-points-management.component.html',
  styleUrls: ['./symbol-points-management.component.scss'],
})
export class SymbolPointsManagementComponent implements OnInit {
  selectedSymbolPointIds$;
  dataSource$;
  constructor(private stateService: StateService, fabricExtensionsService: FabricExtensionsService) {
    fabricExtensionsService.initialize();
  }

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
          sort: this.sortByName(points),
          paginate: true,
          pageSize: 100,
        });
      })
    );
  }

  sortByName(points) {
    const pointsList = [...points];
    return pointsList.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));
  }

  onUpdateSymbolPoints = (IDs: string[]) => this.stateService.updateSelectedSymbolPointIds(IDs);
}
