import { Component } from '@angular/core';
import { AngularSplitModule } from 'angular-split';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { filter, take, takeUntil } from 'rxjs/operators';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ContentList, ListCategories, ReplaceAssemblyRequest, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssembliesGridComponent } from '../../components/assemblies/assemblies-grid.component';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { AssemblyListItemResolver } from './assemblies-list-item.resolver';
import { ListApi } from '@hcworkspace/shared/content/list-management/api';
import { ListApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  standalone: true,
  imports: [
    SharedContentListManagementFeatureModule,
    AssembliesGridComponent,
    AngularSplitModule,
    TranslocoDirective
  ],
  
  providers: [
    {
      provide: CONTENT_LIST_ITEM_RESOLVER,
      useClass: AssemblyListItemResolver,
      multi: true,
    },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: ListApi, useExisting: ListApiService },
  ],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;

  selectedCategories: string[];
  selectedList: ContentList;
  unsubscribe$ = new Subject<void>();
  selectedAssemblyId: string;
  categories = ['Estimating:Assemblies'];

  constructor(
    private assembliesFacade: AssembliesFacade,
    private listApi: ListApi
  ) {

    const categories: ListCategories = {
      rootIdentifier: 'Estimating:Assemblies'
    };

    this.setSelectedCategories(categories);

    this.assembliesFacade.splitterConfigurationForAssemblies$.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
      
      this.assembliesFacade.selectedList$.pipe(take(1))
      .subscribe((list) => {
        this.selectedList = list;
        this.listApi.selectList(list);
      });

    this.assembliesFacade.selectedAssembly$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedAssembly) => Boolean(selectedAssembly))
      )
      .subscribe((selectedAssembly) => (this.selectedAssemblyId = selectedAssembly.id));

    this.listApi.selectedList$.subscribe((list) => {
      this.assembliesFacade.selectedListChanged(list);
    });
    });
  }

  onDragEnd(e: { gutterNum: number; sizes: number[] }) {
    this.config.columns.forEach((column, index) => (column.size = e.sizes[index]));
    this.assembliesFacade.saveSplitterConfiguration(cloneDeep(this.config));
  }

  onDropElementToList(e) {
    if (e.event.itemData.id === this.selectedAssemblyId) {
      if (!Boolean(e.destinationList) || e.destinationList.id === this.selectedList?.id) {
        e.cancel = true;
        return;
      }
      const moveRequest: ReplaceAssemblyRequest = {
        description: e.event.itemData.description,
        listId: e.destinationList.id,
      };
      this.assembliesFacade.moveAssembly(e.event.itemData.id, moveRequest);
    }
  }

  private setSelectedCategories(categories: ListCategories) {
    this.assembliesFacade.setSelectedCategories(categories);
    this.assembliesFacade.loadLists(categories, null);
  }
}
