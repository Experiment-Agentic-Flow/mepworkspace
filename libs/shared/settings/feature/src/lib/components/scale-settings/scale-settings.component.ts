import {Component, OnInit, ViewChild} from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-scale-settings',
  templateUrl: './scale-settings.component.html',
  styleUrls: ['./scale-settings.component.scss']
})
export class ScaleSettingsComponent implements OnInit {
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  isScalesLoading$: Observable<boolean>;
  scales$: Observable<any>;
  allCategories$: Observable<string[]>;
  selectedCategory = 'All';

  constructor(public stateService: StateService) { }

  ngOnInit(): void {
    this.stateService.loadScales();
    this.isScalesLoading$ = this.stateService.isScalesLoading$;
    this.scales$ = this.stateService.scales$;
    this.allCategories$ = this.stateService.allCategories$;
  }

  public onScaleCategoryTypeChanged(selectedCategory: string){
    if (selectedCategory === "All") {
      this.dataGrid.instance.clearFilter();
    } else {
      this.dataGrid.instance.filter(["category", "=", selectedCategory]);
    }
  }
}
