import { Component, Inject } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AssembliesFeatureConfig } from '../../config/assemblies-feature.config';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';

  selectedIndustries: DiscriminatorIndustry[] = [];

  constructor(
    private stateService: StateService,
    private assembliesHelper: AssembliesHelper,
    @Inject(AssembliesFeatureConfig) private assembliesFeatureConfig: AssembliesFeatureConfig
  ) {
    this.stateService.applicationSettings$.pipe(take(1)).subscribe((settings) => {
      const regionsIndustriesConfig = this.assembliesFeatureConfig.regionsIndustriesConfig.regionsIndustries;
      this.selectedIndustries = this.assembliesHelper.getOrderedRegionIndustries(
        regionsIndustriesConfig,
        settings.region,
        settings.selectedIndustries
      );
    });
  }
}
