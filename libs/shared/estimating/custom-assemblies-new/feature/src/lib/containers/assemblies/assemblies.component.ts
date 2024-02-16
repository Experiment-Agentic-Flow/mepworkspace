import { Component } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { combineLatest } from 'rxjs';
import { take } from 'rxjs/operators';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ListCategories, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';

import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { ListTreeComponent } from '../../components/list-tree/list-tree.component';
import { StateService } from '../../application-services/state.service';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  standalone: true,
  imports: [
    ListTreeComponent,
    AssembliesGridComponent,
    SharedEstimatingUserInterfaceIndustryToolbarModule,
    SharedContentListManagementFeatureModule,
    AngularSplitModule,
    TranslocoDirective
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;

  availableIndustries: DiscriminatorIndustry[] = [];
  selectedCategories: string[];
  selectedIndustry: DiscriminatorIndustry;
  selectedRegion: string;
  categories: ListCategories;

  constructor(
    private stateService: StateService,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade
  ) {

    combineLatest([this.stateService.applicationSettings$])
      .pipe(takeUntilDestroyed())
      .subscribe(([settings]) => {
        const regionsIndustries = this.stateService.supportedRegionIndustries;
        this.availableIndustries = this.regionsIndustriesHelper.getOrderedSelectedSupportedIndustries(
          regionsIndustries,
          settings.region,
          settings.selectedIndustries
        );

        this.selectedRegion = settings.region;
        this.selectedIndustry = this.availableIndustries[0];

        const categories : ListCategories = {
          rootIdentifier: 'Assemblies',
          industry: this.selectedIndustry,
          region: settings.region
        }; // TODO - move in one place

        this.categories = categories;
        this.setSelectedCategories(categories, this.selectedIndustry);
    });

    this.assembliesFacade.splitterConfigurationForAssemblies$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
    });
  }

  onDragEnd(e: { gutterNum: number; sizes: number[] }) {
    this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  onIndustryTabClicked(selectedIndustry: DiscriminatorIndustry){
    this.selectedIndustry = selectedIndustry;

    const categories : ListCategories = {
      rootIdentifier: 'Assemblies',
      industry: selectedIndustry,
      region: this.selectedRegion
    }; // TODO - move in one place
    this.setSelectedCategories(categories, selectedIndustry);
  }

  private setSelectedCategories(categories: ListCategories, selectedIndustry: DiscriminatorIndustry) {
    this.assembliesFacade.setSelectedCategories(categories);
  }
}
