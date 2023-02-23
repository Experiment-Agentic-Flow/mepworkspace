import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { BomBreadcrumbsService } from '../../services/bom-breadcrumbs.service';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
})
export class BomComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  private previousRoute: string;
  private routesWithoutBreadCrumbs: string [] = ['/orders/myorders', '/orders/orderlist'];

  breadCrumbs$: Observable<Breadcrumb[]>;
  selectedBom$: Observable<BomModel>;
  displayBreadcrumb = true;

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private toastService: ToastService,
    private bomBreadcrumbsService: BomBreadcrumbsService,
    private projectsFacade: SxuiProjectsFacade,
  ) {
    this.previousRoute = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
    this.breadCrumbs$ = this.bomBreadcrumbsService.breadcrumbs$;
  }

  ngOnInit() {
    this.setupVisibilityOfBreadCrumbs();
    this.selectedBom$ = this.projectsFacade.bom$;
  }

  onCreateOrdersSuccess(orderIds: string[]) {
    this.bomBreadcrumbsService.breadcrumbs$.pipe(take(1)).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'], {
        queryParams: { orderIds: orderIds },
        state: {
          breadCrumbs: [...breadCrumbs],
        },
      });
    });
  }

  onCreateOrdersFailure() {
    this.toastService.error(
      this.translocoService.translateObject('procurementProjects.projectDetails.bomGrid.createOrdersFailure')
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    /* We don't want to clear selected bom while come back from supplier pricing */
    //this.projectsFacade.bomUnloaded();
  }

  private setupVisibilityOfBreadCrumbs() {
    if(this.previousRoute) {
      let previousRoute = { route: this.previousRoute };
      sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));
    }

    let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

    if(this.routesWithoutBreadCrumbs.some(route => route.localeCompare(previousRoute.route, 'en', { sensitivity: 'base' }) === 0)) {
      this.displayBreadcrumb = false;
    }
  }
}
