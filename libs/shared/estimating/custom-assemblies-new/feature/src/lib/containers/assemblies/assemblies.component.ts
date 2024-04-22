import { Component } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { take } from 'rxjs/operators';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ListCategories, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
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

  selectedCategories: string[];
  categories: ListCategories;

  constructor(
    private assembliesFacade: AssembliesFacade
  ) {

    const categories : ListCategories = {
      rootIdentifier: 'Estimating:Assemblies'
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



  private setSelectedCategories(categories: ListCategories) {
    this.assembliesFacade.setSelectedCategories(categories);
  }
}
