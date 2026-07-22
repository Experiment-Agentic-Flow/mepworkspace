import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { Router } from '@angular/router';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BomLineInterface } from '@hcworkspace/sxui/search/model';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
  standalone: false,
})
export class SearchComponent implements OnInit, OnDestroy {
  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject<void>();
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
    private toastService: MepToastService,
    private router: Router,
    private ordersFacade: OrdersFacade,
    private projectsFacade: SxuiProjectsFacade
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

    this.stateService.selectedProject$.subscribe((project) => {
      this.projectId = project?.id;
    });

    this.stateService.searchOpenedFromBomPage$.pipe(takeUntil(this.unsubscribe$)).subscribe((opened) => {
      this.searchOpenedFromBomPage = opened;
    });

    this.setupAddSearchItemTooltip();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  setupAddSearchItemTooltip(): void {
    this.contentSearchOptions.actions.addSearchItem.isTooltipVisible = true;
    this.contentSearchOptions.actions.addSearchItem.tooltipEnabledText = this.translocoService.translate(
      `${this.translationScopeSelector}.search.addTooltipEnabledText`
    );
    this.contentSearchOptions.actions.addSearchItem.tooltipDisabledText = this.translocoService.translate(
      `${this.translationScopeSelector}.search.addTooltipDisabledText`
    );
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((selected) => {
      this.selectedBomLines = selected.data.map(this.mapModel);
      const searchBreadcrumb = {
        id: 'search',
        name: this.translocoService.translate(`${this.translationScopeSelector}.searchBreadcrumb`),
        path: '/search',
      };
      if (this.searchOpenedFromBomPage) {
        this.stateService.selectedBom$.pipe(take(1)).subscribe((bom) => {
          this.addNewBomLines(bom.id, this.selectedBomLines);
          this.ordersFacade.addNewBreadcrumb(searchBreadcrumb);
          this.ordersFacade.addNewBreadcrumb({
            id: 'bomName',
            name: bom.name,
            path: `/bom/${bom.id}`,
          });
          this.projectsFacade.openSearchPageFromBomItem(false);
        });
      } else {
        this.openAddItemsPopup();
        this.ordersFacade.setOrdersBreadcrumbs([searchBreadcrumb]);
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
          source: 'CatalogNumber',
          identifier: item.catalogNumber,
        },
        {
          source: 'Topaz',
          identifier: item.id,
        },
      ],
    };
  };

  addNewBomLinesFromPopup(bomId: string): void {
    this.addNewBomLines(bomId, this.selectedBomLines);
  }

  addNewBomLines(bomId: string, value: BomLineInterface[]) {
    this.stateService.addNewBomLines(bomId, value);

    this.stateService.isAddNewBomLinesSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.isAddBomLinesPopupVisible) {
        this.closeAddItemsPopup();
      } else {
        this.closeAddBomPopup();
      }

      this.router.navigate([`/bom/${bomId}`]);
      this.toastService.success(
        this.translocoService.translate(`${this.translationScopeSelector}.search.addBomLineSuccess`),
        'addBomLineSuccessToast'
      );

      let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
      let previousRoute = { route: route };

      sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));
    });

    this.stateService.isAddNewBomLinesFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${this.translationScopeSelector}.search.addBomLineFailed`)
      );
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
