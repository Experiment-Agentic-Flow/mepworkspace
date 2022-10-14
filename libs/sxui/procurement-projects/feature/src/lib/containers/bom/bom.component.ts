import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { BomBreadcrumbsService } from '../../services/bom-breadcrumbs.service';

@Component({
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
})
export class BomComponent implements OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private toastService: ToastService,
    private bomBreadcrumbsService: BomBreadcrumbsService
  ) {
    this.breadCrumbs$ = this.bomBreadcrumbsService.breadcrumbs$;
  }

  onCreateOrdersSuccess() {
    const currentPageUrl = this.router.routerState.snapshot.url;
    const returnToText = this.translocoService.translateObject('orders.returnToBOM');
    this.bomBreadcrumbsService.breadcrumbs$.pipe(take(1)).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'], {
        state: {
          returnToText: returnToText,
          previousRoute: currentPageUrl,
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
}
