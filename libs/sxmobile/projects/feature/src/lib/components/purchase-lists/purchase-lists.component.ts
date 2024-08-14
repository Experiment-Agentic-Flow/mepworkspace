import { Component, OnDestroy, OnInit } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject, takeUntil } from 'rxjs';
import { PresetList, ProcurementProject, PurchaseList } from '@hcworkspace/sxmobile/projects/model';
import { Router } from "@angular/router";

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
  selectedProject: ProcurementProject;

  constructor(private projectsFacade: SxmobileProjectsFacade,
              private router: Router) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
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

    this.handleProjectChange();
    this.getListsInfo();
    this.listsErrorsHandler();
  }

  handleProjectChange() {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.showSpinner = true;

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
  }

  getListsInfo(): void {
    this.projectsFacade.allPresetListItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((presetLists: PresetList[]) => {
        this.presetLists = [...presetLists];
        this.showSpinner = false;
      });

    this.projectsFacade.allPurchaseListItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((purchaseLists: PurchaseList[]) => {
        this.purchaseLists = [...purchaseLists];
        this.showSpinner = false;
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

  handlePurchaseItemClick(purchaseList: PurchaseList) {
    this.projectsFacade.setSelectedPurchaseList(purchaseList);
    this.router.navigate([`projects/${this.selectedProject.id}/purchaselist/${purchaseList.id}`]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
