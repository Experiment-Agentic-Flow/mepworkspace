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

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit, OnDestroy {
  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject();
  bomId: string;
  isAddBomLinesPopupVisible = false;
  selectedBomLines: BomLineInterface[] = [];
  searchOpenedFromBomPage: boolean;

  private translationScope: ProviderScope | undefined;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private projectFacade: SxuiProjectsFacade,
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

    this.projectFacade.selectedBom$.subscribe((bom) => {
      this.bomId = bom.id;
    });

    this.projectFacade.isAddNewBomLinesSuccess$.subscribe((isUpdateSuccess) => {
      this.router.navigate([`/bom/${this.bomId}`]);
    });

    this.projectFacade.searchOpenedFromBomPage$.pipe(takeUntil(this.unsubscribe$)).subscribe((opened) => {
      this.searchOpenedFromBomPage = opened;
    });
  }

  ngOnDestroy() {
    this.projectFacade.openSearchPageFromBomItem(false);
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((selected) => {
      this.selectedBomLines = selected.data.map(this.mapModel);

      if (this.searchOpenedFromBomPage) {
        this.addNewBomLines(this.bomId, this.selectedBomLines);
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
                    Source: 'Topaz',
                    Identifier: this.bomId,
                },
                {
                    Source: 'Topaz',
                    Identifier: this.bomId,
                },
            ],
        };
    };

  addNewBomLinesFromPopup(bomId: string): void {
    this.addNewBomLines(bomId, this.selectedBomLines);
    }

  addNewBomLines(bomId: string, value: BomLineInterface[]) {
    this.projectFacade.addNewBomLines(bomId, value);
  }

  openAddItemsPopup(): void {
    this.isAddBomLinesPopupVisible = true;
  }

  closeAddItemsPopup(): void {
    this.isAddBomLinesPopupVisible = false;
  }
}
