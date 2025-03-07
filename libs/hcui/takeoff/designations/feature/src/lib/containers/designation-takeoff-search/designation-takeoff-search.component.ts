import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DesignationTakeoffSearchConfigFactoryService } from '../../services/designation-takeoff-search-config-factory.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { Observable, take } from 'rxjs';
import { DesignationsFacade } from '@hcworkspace/hcui/takeoff/designations/data-access';

@Component({
  selector: 'mep-designation-takeoff',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HcuiTakeoffCoreFeatureModule
  ],
  templateUrl: './designation-takeoff-search.component.html',
  styleUrls: ['./designation-takeoff-search.component.scss'],
})
export class DesignationTakeoffSearchComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  // categoryId: string;

  constructor(
    private designationTakeoffSearchConfigFactoryService: DesignationTakeoffSearchConfigFactoryService,
    private estimatesApi: EstimatesApi,
    private designationsFacade: DesignationsFacade
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.designationTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
    // this.categoryId = 'Estimating:Designations_' + this.estimatesApi.selectedEstimateId();
    this.designationsFacade.designationsActivated('Estimating:Designations_' + this.estimatesApi.selectedEstimateId());
  }

  onTakeoffClicked(e) {
    // HON-30778 Designation takeoff side panel
  }
}
