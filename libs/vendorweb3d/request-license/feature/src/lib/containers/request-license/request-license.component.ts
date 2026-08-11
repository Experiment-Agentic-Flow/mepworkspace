import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PAGE_MODE_FORM, PAGE_MODE_SUCCESS, PageMode } from '@hcworkspace/vendorweb3d/request-license/model';
import { Vendorweb3dRequestLicenseFacade } from '@hcworkspace/vendorweb3d/request-license/data-access';
import { Subject, take, takeUntil } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-request-license',
  templateUrl: './request-license.component.html',
  styleUrls: ['./request-license.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RequestLicenseComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  pageMode: PageMode = PAGE_MODE_FORM;
  constructor(
    private readonly requestLicenseFacade: Vendorweb3dRequestLicenseFacade,
    private readonly router: Router
  ) {}

  ngOnInit() {
    this.checkRequestedLicense();
  }

  checkRequestedLicense(): void {
    this.requestLicenseFacade.requestedLicense$
      .pipe(takeUntil(this.unsubscribe$), take(1))
      .subscribe((requestedLicense) => {
        if (requestedLicense) {
          this.router.navigateByUrl('/');
        }
      });
  }

  onFormSubmit() {
    this.pageMode = PAGE_MODE_SUCCESS;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  protected readonly PAGE_MODE_FORM = PAGE_MODE_FORM;
  protected readonly PAGE_MODE_SUCCESS = PAGE_MODE_SUCCESS;
}
