import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { Url } from '../../assets/constants/create-bom-constants';
import { PhaseTypeEnum } from '@hcworkspace/sxui/orders/model';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

@Component({
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
  standalone: false,
})
export class BomComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  breadCrumbs$: Observable<Breadcrumb[]>;
  selectedBom$: Observable<BomModel>;

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private toastService: ToastService,
    private projectsFacade: SxuiProjectsFacade,
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit() {
    this.projectsFacade.bom$.pipe(take(1)).subscribe((bom) => {
      this.ordersFacade.addNewBreadcrumb({
        id: 'bomName',
        name: bom.name,
        path: `${Url.bom}/${bom.id}`,
      });
    });

    this.breadCrumbs$ = this.ordersFacade.ordersBreadcrumbs$;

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
    this.toastService.error(
      this.translocoService.translateObject(
        `procurementProjects.projectDetails.bomGrid.${phaseType === PhaseTypeEnum.Order ? 'createOrdersFailure' : 'createQuotesFailure'}`
      )
    );
  }

  onItemSelected($event: any) {
    this.ordersFacade.ordersBreadcrumbsChanged($event);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    /* We don't want to clear selected bom while come back from supplier pricing */
    //this.projectsFacade.bomUnloaded();
  }
}
