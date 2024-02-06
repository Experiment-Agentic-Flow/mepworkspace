import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, combineLatest, merge } from 'rxjs';
import { map, take, takeUntil, startWith } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { BomBreadcrumbsService } from '../../services/bom-breadcrumbs.service';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { Url } from '../../assets/constants/create-bom-constants';
import { PhaseTypeEnum } from '@hcworkspace/sxui/orders/model';

@Component({
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
})
export class BomComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  breadCrumbs$: Observable<Breadcrumb[]>;
  selectedBom$: Observable<BomModel>;

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private toastService: ToastService,
    private bomBreadcrumbsService: BomBreadcrumbsService,
    private projectsFacade: SxuiProjectsFacade,
  ) { }

  ngOnInit() {
    this.setupBreadCrumbs();
    this.selectedBom$ = this.projectsFacade.bom$;

    this.selectedBom$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedBom) => {
      this.projectsFacade.bomSelected(selectedBom);
    });
  }

  onCreateOrdersSuccess(orderIds: string[]) {
    this.breadCrumbs$.pipe(take(1)).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'], {
        queryParams: { ids: orderIds },
        state: {
          breadCrumbs: [...breadCrumbs],
        },
      });
    });
  }

  onCreateOrdersFailure(phaseType: string) {
    phaseType === PhaseTypeEnum.Order ? 
    this.toastService.error(
      this.translocoService.translateObject('procurementProjects.projectDetails.bomGrid.createOrdersFailure'))
    :
    this.toastService.error(
      this.translocoService.translateObject('procurementProjects.projectDetails.bomGrid.createQuotesFailure'))
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    /* We don't want to clear selected bom while come back from supplier pricing */
    //this.projectsFacade.bomUnloaded();
  }

  private setupBreadCrumbs() {
    let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

    switch(true) {
      case (previousRoute.route === Url.myQuotesAndOrders):
        this.projectsFacade.selectedBom$ = this.projectsFacade.bom$;
        this.breadCrumbs$ = this.bomBreadcrumbsService.myQuotesAndOrdersBreadCrumbs$;
        break;

      case (previousRoute.route === Url.orderList):
        this.breadCrumbs$ = this.bomBreadcrumbsService.orderListBreadCrumbs$;
        break;

      case (previousRoute.route === Url.myBoms):
        this.breadCrumbs$ = this.bomBreadcrumbsService.myBomsBreadCrumbs$;
        break;

      case (previousRoute.route.startsWith(Url.bom)):
        this.breadCrumbs$ = this.bomBreadcrumbsService.projectBreadCrumbs$;
        break;

      case (previousRoute.route === Url.search):
        this.projectsFacade.searchOpenedFromBomPage$.pipe(take(1)).subscribe((result) => {
          if(result) {
            this.breadCrumbs$ = combineLatest([this.bomBreadcrumbsService.projectBreadCrumbs$,this.bomBreadcrumbsService.searchBreadCrumbs$])
              .pipe(map(([projectBreadcrumbs, searchBreadcrumbs]) => [...projectBreadcrumbs, ...searchBreadcrumbs]));

            this.projectsFacade.openSearchPageFromBomItem(false);
          } else {
            this.breadCrumbs$ = this.bomBreadcrumbsService.searchBreadCrumbs$;
          }
        });
        break;

      default:
        this.breadCrumbs$ = this.bomBreadcrumbsService.projectBreadCrumbs$;
        break;
    }
  }
}
