import { BomModel } from './../../../../../model/src/lib/models/bom-model';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { BomBreadcrumbsService } from '../../services/bom-breadcrumbs.service';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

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
  ) {
    this.breadCrumbs$ = this.bomBreadcrumbsService.breadcrumbs$;
  }

  ngOnInit() {
    this.selectedBom$ = this.projectsFacade.bom$;
  }

  onCreateOrdersSuccess() {
    this.bomBreadcrumbsService.breadcrumbs$.pipe(take(1)).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'], {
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
}
