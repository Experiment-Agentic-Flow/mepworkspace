import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DesignationTakeoffSearchConfigFactoryService } from '../../services/designation-takeoff-search-config-factory.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { Observable, take } from 'rxjs';
import { HcuiTakeoffAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
@Component({
  selector: 'mep-designation-takeoff',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HcuiTakeoffCoreFeatureModule,
    HcuiTakeoffAssembliesFeatureModule
  ],
  templateUrl: './designation-takeoff-search.component.html',
  styleUrls: ['./designation-takeoff-search.component.scss'],
})
export class DesignationTakeoffSearchComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private designationTakeoffSearchConfigFactoryService: DesignationTakeoffSearchConfigFactoryService,
    private assembliesTakeoffApi: AssembliesTakeoffApi,
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.designationTakeoffSearchConfigFactoryService.searchProviderConfigs$.pipe(take(1));
  }

  onTakeoffClicked(e) {
    this.assembliesTakeoffApi.designationSelectedForTakeoff(e.providerKey, e.item.id, e.item.name);
  }
}
