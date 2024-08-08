import { Component, OnDestroy, OnInit } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ProjectsService, Urls } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-purchase-lists',
  templateUrl: './purchase-lists.component.html',
  styleUrl: './purchase-lists.component.scss',
})
export class PurchaseListsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  showSpinner: boolean;
  presetLists: PresetList[] = [];
  purchaseLists: PurchaseList[] = [];

  constructor(
    private projectsFacade: SxmobileProjectsFacade,
    private projectsService: ProjectsService
  ) {}

  ngOnInit() {
    //TODO: replace projectName and id from the selected project in the store
    this.projectsFacade.setProjectBreadcrumbs([
      {
        id: 'projects',
        name: 'Projects',
        path: Urls.projects,
      },
      {
        id: 'projectName',
        name: 'Westminster Building',
        path: `${Urls.projects}/1`,
      },
    ]);

    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;

    this.getListsInfo();
    this.listsErrorsHandler();
  }

  getListsInfo(): void {
    this.showSpinner = true;

    this.projectsFacade.allPresetListItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((presetLists: PresetList[]) => {
        if (presetLists?.length) {
          this.presetLists = [...presetLists];
        }

        this.projectsService.loadAllPurchaseLists();
      });

    this.projectsFacade.allPurchaseListItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((purchaseLists: PurchaseList[]) => {
        if (purchaseLists?.length) {
          this.purchaseLists = [...purchaseLists];
          this.showSpinner = false;
        }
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
