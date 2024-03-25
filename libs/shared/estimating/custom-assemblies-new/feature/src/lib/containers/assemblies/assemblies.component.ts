import { Component } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { take } from 'rxjs/operators';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ListCategories, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';

import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { ListTreeComponent } from '../../components/list-tree/list-tree.component';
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

  availableIndustries: DiscriminatorIndustry[] = []; // To be removed when the industries are removed from the UIq
  selectedCategories: string[];
  selectedIndustry: DiscriminatorIndustry;
  categories: ListCategories;

  constructor(
    private assembliesFacade: AssembliesFacade
  ) {
    this.availableIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];

    this.selectedIndustry = DiscriminatorIndustry.Electrical;

    const categories : ListCategories = {
      rootIdentifier: 'Assemblies'
    };

    this.setSelectedCategories(categories);

    this.assembliesFacade.splitterConfigurationForAssemblies$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
    });
  }

  onDragEnd(e: { gutterNum: number; sizes: number[] }) {
    this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  onIndustryTabClicked(selectedIndustry: DiscriminatorIndustry){ //TODO - to be removed when the UI is updated to remove the industries
    this.selectedIndustry = selectedIndustry;

    const categories : ListCategories = {
      rootIdentifier: 'Assemblies',
    };
    this.setSelectedCategories(categories);
  }

  private setSelectedCategories(categories: ListCategories) {
    this.assembliesFacade.setSelectedCategories(categories);
  }
}
