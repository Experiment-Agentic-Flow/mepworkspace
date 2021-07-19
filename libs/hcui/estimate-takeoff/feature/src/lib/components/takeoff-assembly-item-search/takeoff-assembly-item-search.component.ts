import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-assembly-item-search',
  templateUrl: './takeoff-assembly-item-search.component.html',
  styleUrls: ['./takeoff-assembly-item-search.component.scss'],
})
export class TakeoffAssemblyItemSearchComponent implements OnInit {
  @Output() closeAssemblyItemSearch = new EventEmitter();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Favorites);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  contentSearchOptions = new ContentSearchOptions();

  constructor(private stateService: StateService, private translocoService: TranslocoService) {}

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'estimateTakeoff.assemblyItemSearch.add'
    );
    this.configureSearchProviders();
  }

  onCloseAssemblyItemSearch() {
    this.closeAssemblyItemSearch.emit();
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onCloseAssemblyItemSearch();
    }
  }

  private configureSearchProviders() {
    this.activeToolbarItem$
      .pipe(
        switchMap((activeToolbarItem) => {
          let contentProviders: Observable<ContentProvider[]> = EMPTY;

          switch (activeToolbarItem) {
            case ToolbarOptions.Favorites:
              contentProviders = this.stateService.assemblyAddItemFavoritesContentProviders$;
              break;
            case ToolbarOptions.Search:
              contentProviders = this.stateService.contentProviders$.pipe(
                map((providers) => providers.filter((provider) => provider.providerKey !== 'assemblies'))
              );
              break;
          }

          return contentProviders;
        })
      )
      .subscribe((providers) => {
        this.contentSearchOptions.providers = providers.map((provider) => provider.contentSearchConfig);
      });
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }
}
