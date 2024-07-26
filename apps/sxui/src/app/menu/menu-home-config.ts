import { Injectable, OnDestroy } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { StateService } from '@hcworkspace/sxui/manage-contractors/feature';
import { Observable, of, Subject } from 'rxjs';
import { takeUntil, tap } from 'rxjs/operators';
import { MenuDefinition } from './menu-definition';
import { SearchStateService } from '@hcworkspace/sxui/search/feature';
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig implements OnDestroy {
  menuOptions$: Observable<MenuOptions>;
  private readonly unsubscribe$ = new Subject<void>();
  menuTopItems: Menu[] = [];
  menuBottomItems: Menu[] = [];

  constructor(
    private menuDefinition: MenuDefinition,
    private stateService: StateService,
    private searchStateService: SearchStateService,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    this.getMenuItems();
    this.stateService.isDistributorPortalEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
      const contractorManagement = this.menuDefinition.contractorManagement();
      const jobAnalysis = this.menuDefinition.jobAnalysis();
      const quotesAndOrders = this.menuDefinition.quotesAndOrders();
      const priceFileProcessing = this.menuDefinition.priceFileProcessing();
      if (enabled && this.menuDuplicateChecker(contractorManagement)) {
        this.menuTopItems.push(contractorManagement);
        this.menuTopItems.push(jobAnalysis);
        this.menuTopItems.push(quotesAndOrders);
        this.menuTopItems.push(priceFileProcessing);
        this.menuBottomItems.push(this.menuDefinition.settings());
      }
    });
  }

  private getMenuItems() {
    this.menuTopItems.push(this.menuDefinition.projects());
    this.menuTopItems.push(this.menuDefinition.myQuotesAndOrders());
    this.featureFlagsApi.featureFlagData$
      .pipe(
        tap((data) => {
          if (data.SX_MyBomsGrid && this.menuDuplicateChecker(this.menuDefinition.myBoms())) {
            this.menuTopItems.push(this.menuDefinition.myBoms());
          }
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe();

    this.searchStateService.isSearchItemEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((isEnable) => {
      if (isEnable && this.menuDuplicateChecker(this.menuDefinition.search())) {
        this.menuTopItems.push(this.menuDefinition.search());
      }
    });
    this.menuBottomItems.push(this.menuDefinition.myDistributors());

    const menuOptions: MenuOptions = {
      menuTop: this.menuTopItems,
      menuBottom: this.menuBottomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }

  public menuDuplicateChecker = (obj: Menu) => {
    const filteredArray = this.menuTopItems.filter((elm) => obj.id === elm.id);
    return filteredArray.length === 0 ? true : false;
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
