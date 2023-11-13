import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Router } from '@angular/router';
import { BomLineInterface } from './bom-line.interface';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit, OnDestroy {
  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject();
  isAddBomLinesPopupVisible = false;
  isAddBomPopupVisible = false;
  selectedBomLines: BomLineInterface[] = [];
  searchOpenedFromBomPage: boolean;
  projectId: string;
  readonly translationScopeSelector: string = 'sxuiSearchContentProvider';

  private translationScope: ProviderScope | undefined;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private projectFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private router: Router
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  ngOnInit() {
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.contentSearchOptions.searchResults.enableMultiSelect = true;

    this.translocoService
      .selectTranslate('search.addButton', {}, this.translationScope)
      .pipe(take(1))
      .subscribe((translation) => {
        this.contentSearchOptions.actions.addSearchItem.text = translation;
      });

    this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers;
    });

    this.projectFacade.selectedProject$.subscribe((project) => {
      this.projectId = project.id;
    });

    this.projectFacade.searchOpenedFromBomPage$.pipe(takeUntil(this.unsubscribe$)).subscribe((opened) => {
      this.searchOpenedFromBomPage = opened;
    });

    this.setupAddSearchItemTooltip()
  }

  ngOnDestroy() {
    this.projectFacade.openSearchPageFromBomItem(false);
  }

  setupAddSearchItemTooltip(): void {
    this.contentSearchOptions.actions.addSearchItem.isTooltipVisible = true
    this.contentSearchOptions.actions.addSearchItem.tooltipEnabledText = this.translocoService.translate(`${this.translationScopeSelector}.search.addTooltipEnabledText`);
    this.contentSearchOptions.actions.addSearchItem.tooltipDisabledText = this.translocoService.translate(`${this.translationScopeSelector}.search.addTooltipDisabledText`);
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((selected) => {
      this.selectedBomLines = selected.data.map(this.mapModel);

      if (this.searchOpenedFromBomPage) {
        this.projectFacade.selectedBom$.pipe(take(1)).subscribe((bom) => {
          this.addNewBomLines(bom.id, this.selectedBomLines);
        });
      } else {
        this.openAddItemsPopup();
      }
    });
  }

  mapModel = (item): BomLineInterface => {
    return {
      Description: item.itemDescription,
      Catalog: item.catalogNumber,
      ManufacturerName: item.manufacturerName,
      PriceQuantity: item.priceQuantity,
      ProductType: item.itemType,
      Size: item.size,
      CrossReferences: [
        {
          Source: 'CatalogNumber',
          Identifier: item.catalogNumber,
        },
        {
          Source: 'Topaz',
          Identifier: item.id,
        },
      ],
    };
  };

  addNewBomLinesFromPopup(bomId: string): void {
    this.addNewBomLines(bomId, this.selectedBomLines);
  }

  addNewBomLines(bomId: string, value: BomLineInterface[]) {
    this.projectFacade.addNewBomLines(bomId, value);

    this.projectFacade.isAddNewBomLinesSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.router.navigate([`/bom/${bomId}`]);
      this.toastService.success(this.translocoService.translate(`${this.translationScopeSelector}.search.addBomLineSuccess`), 'addBomLineSuccessToast');

      let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
      let previousRoute = { route: route };

      sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));
    });

    this.projectFacade.isAddNewBomLinesFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService.error(this.translocoService.translate(`${this.translationScopeSelector}.search.addBomLineFailed`));
    });
  }

  openAddItemsPopup(): void {
    this.isAddBomLinesPopupVisible = true;
  }

  closeAddItemsPopup(): void {
    this.isAddBomLinesPopupVisible = false;
  }

  openAddBomPopup(): void {
    this.closeAddItemsPopup();
    this.isAddBomPopupVisible = true;
  }

  closeAddBomPopup(): void {
    this.isAddBomPopupVisible = false;
  }
}
