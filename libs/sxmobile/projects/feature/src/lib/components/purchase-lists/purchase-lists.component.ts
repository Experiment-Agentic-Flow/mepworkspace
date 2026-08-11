import { Component, ElementRef, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { combineLatest, fromEvent, Observable, skip, Subject, takeUntil, tap } from 'rxjs';
import { PresetList, PurchaseList, PurchaseListItemType } from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';

@Component({
  selector: 'mep-purchase-lists',
  templateUrl: './purchase-lists.component.html',
  styleUrl: './purchase-lists.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PurchaseListsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  showSpinner: boolean = true;
  presetLists: PresetList[] = [];
  purchaseLists: PurchaseList[] = [];
  selectedProject: ProcurementProject;
  displaySearchInput: boolean = true;
  @ViewChild('purchaseListContainer', { static: true }) purchaseListContainer: ElementRef;
  protected readonly PurchaseListItemType = PurchaseListItemType;
  protected readonly PopupTypes = PopupTypes;
  popupVisible$: Observable<boolean>;
  quickSearchPopupVisible$: Observable<boolean>;
  searchString: string;
  resetSearchField: boolean;

  constructor(
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly router: Router,
    private readonly popupControlService: PopupControlService
  ) {}

  ngOnInit() {
    this.handleProjectChange();
    this.getListsInfo();
    this.listsErrorsHandler();
    this.onContainerScroll();
    this.popupVisible$ = this.popupControlService.showProjectPopup;
    this.quickSearchPopupVisible$ = this.popupControlService.showQuickSearchPopup;
  }

  handleProjectChange() {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProject = project;

      this.projectsFacade.setProjectBreadcrumbs([
        {
          id: 'projects',
          name: 'Projects',
          path: Urls.projects,
        },
        {
          id: 'projectName',
          name: this.selectedProject?.projectName,
          path: `${Urls.projects}/${this.selectedProject?.id}`,
        },
      ]);
    });

    this.projectsFacade.isLoadProjectsCalled$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => (this.showSpinner = true));

    this.projectsFacade.isLoadProjectsSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => (this.showSpinner = false));

    this.projectsFacade.isLoadProjectsFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => (this.showSpinner = false));
  }

  getListsInfo(): void {
    combineLatest([this.projectsFacade.allPresetListItems$, this.projectsFacade.allPurchaseListItems$])
      .pipe(takeUntil(this.unsubscribe$), skip(1))
      .subscribe(([presetLists, purchaseLists]) => {
        this.presetLists = [...presetLists];
        this.purchaseLists = [...purchaseLists];
      });
  }

  listsErrorsHandler(): void {
    this.projectsFacade.isLoadPurchaseListsFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.purchaseLists = [];
      this.showSpinner = false;
    });
  }

  onItemSelected($event: any) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
    if ($event === 0) {
      this.projectsFacade.setSelectedProject(null);
    }
  }

  handleListItemClick(list: PurchaseList | PresetList) {
    this.projectsFacade.navigateFromProductDetails$.next(false);
    this.projectsFacade.resetSearchText();
    this.projectsFacade.refreshFacets();
    this.projectsFacade.refreshProducts();
    this.projectsFacade.clearAllFilters();
    this.projectsFacade.setSelectedList(list);
    this.router.navigate([`projects/${this.selectedProject.id}/purchaselist/${list.id}`]);
  }

  onContainerScroll(): void {
    fromEvent(this.purchaseListContainer.nativeElement, 'scroll')
      .pipe(
        tap((event: Event) => {
          const scrollTop = (event.target as HTMLElement).scrollTop;
          this.displaySearchInput = scrollTop === 0;
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe();
  }

  openPopup(): void {
    this.popupControlService.switchPopup(true, PopupTypes.Project);
  }

  onSearchClick(searchString: string): void {
    this.searchString = searchString;

    if (searchString) {
      setTimeout(() => {
        this.projectsFacade.refreshFacets();
        this.projectsFacade.refreshProducts();
        this.projectsFacade.clearAllFilters();
        this.popupControlService.switchPopup(true, PopupTypes.QuickSearch);
      }, 500);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onQuickSearchClose(): void {
    this.searchString = '';
    this.resetSearchField = true;

    // timeout needed, to update value after popup close, to be able to trigger changes later again
    setTimeout(() => {
      this.resetSearchField = false;
    }, 200);
  }
}
