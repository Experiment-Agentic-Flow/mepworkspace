/*
* Copyright © 2021, Trimble Inc.
* All rights reserved.
*
* The entire contents of this file is protected by U.S. and
* International Copyright Laws. Unauthorized reproduction,
* reverse-engineering, and distribution of all or any portion of
* the code contained in this file is strictly prohibited and may
* result in severe civil and criminal penalties and will be
* prosecuted to the maximum extent possible under the law.
*
* CONFIDENTIALITY
*
* This source code and all resulting intermediate files, as well as the
* application design, are confidential and proprietary trade secrets of
* Trimble Inc.
*/

import { catchError, take } from 'rxjs/operators';
import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  HostListener,
  HostBinding,
  OnDestroy
} from '@angular/core';
import * as models from 'powerbi-models';
import * as environment from '../../../../environments/environment';
import { ReportsService } from '../../../services/reports.service';
import { CustomerService } from '../../../services/customer.service';
import { CustomerViewModel } from '../../../models/customer-view-model';
import { EmbedReportViewModel } from '../../../models/embed-report-view-model';
import { EmbedTokenViewModel } from '../../../models/embed-token-view-model';
import { UserViewModel } from '../../../models/user-view-model';
import { ReportViewModel } from '../../../models/report-view-model';
import { LogService } from '../../../services/log.service';
import { StateService } from '../../../services/state.service';
import { CustomerRole } from '../../../models/customer-role';
import { Subscription, forkJoin } from 'rxjs';
import { Page } from 'page';
import { StorageService } from '../../../services/storage.service';
import { UserService } from '../../../services/user.service';
import { ChooseCompanyComponent } from '../choose-company/choose-company.component';
import { ModalService, ModalSize } from '../../../services/modal.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ErrorService } from '../../../services/error.service';
import { ChooseCompanyViewModel } from '../../models/choose-company-view-model';

@Component({
  selector: 'app-reports-default',
  templateUrl: './reports-default.component.html',
  styleUrls: ['../../reports.component.scss', './reports-default.component.scss']
})
export class ReportsDefaultComponent implements OnInit, OnDestroy {
  @HostBinding('class') class = 'modus-content-rows';
  @ViewChild('reportElement', { read: ElementRef }) reportElement: ElementRef;

  public childCustomers: CustomerViewModel[];
  public isBookmarkStateSet = false;
  public isPageBookmarked = false;
  public reports: ReportViewModel[] = [];
  public showChooseCompanyButton = false;
  public showError = false;
  public showInvalidCustomerError = false;
  public supportEmailAddress = environment.environment.supportEmailAddress;
  public user: UserViewModel;
  public bsModalRef: BsModalRef;
  public reportLayoutType: models.LayoutType;
  public reportBookmarkName = '';

  private embedToken: EmbedTokenViewModel;
  private report: any;
  private reportId = '';
  private resizeTimer: any;
  private subscriptions: Subscription[] = [];

  constructor(
    public reportsService: ReportsService,
    public customerService: CustomerService,
    public logService: LogService,
    public stateService: StateService,
    public storageService: StorageService,
    public userService: UserService,
    public modalService: ModalService,
    public errorService: ErrorService
  ) { }

  public get isUserInternal(): boolean {
    return this.user.customerRole.toLowerCase() === CustomerRole.internal.toLowerCase();
  }

  public get isInternalRoleSelected(): boolean {
    return this.role === CustomerRole.internal;
  }

  public get isChildCustomerSelected(): boolean {
    return this.stateService.effectiveChildCustomerId !== this.stateService.effectiveParentCustomerId;
  }

  public get isUserParent(): boolean {
    return (this.user.customerId.toString() === this.stateService.effectiveParentCustomerId) && !this.isInternalRoleSelected;
  }
  public get showBookmarkButtons(): boolean {
    return this.isBookmarkStateSet && !this.isUserInternal;
  }

  public get role(): string {
    return this.customerService.getCustomerRoleFromString(
      this.stateService.effectiveRole
    );
  }

  @HostListener('window:resize', ['$event']) onResize() {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => {
      this.handleWindowResize();
    }, 500);
  }

  async ngOnInit(): Promise<void> {
    const user = this.stateService.currentUser;
    if (user.customerId === -1) {
      this.showInvalidCustomerError = true;
    } else {
      this.initUserData(user);
      this.initReportAndChildData();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  public initUserData(user: UserViewModel): void {
    this.user = user;
  }

  public initReportAndChildData(): void {
    // Get Reports List and Child Customer List
    const fetchReportsForRole = this.isUserInternal ? CustomerRole.internal : this.user.customerRole;
    const reportsObservable = this.reportsService.getAllReports(fetchReportsForRole, this.user.customerIsPremium);
    const childObservable = this.customerService.getAllChildrenForCustomer(+this.stateService.effectiveParentCustomerId);
    const joinObservable = forkJoin([reportsObservable, childObservable])
      .pipe(catchError(ErrorService.handleHttpErrorResponse));

    this.subscriptions.push(
      joinObservable.subscribe(result => {
        this.initReportDisplay(result[0], result[1]);
      },
        async () => {
          this.errorService.navigateToErrorPage('An error was encountered while fetching the report list');
        })
    );
  }

  public initReportDisplay(reports: ReportViewModel[], childCustomers: CustomerViewModel[]): void {
    this.reports = reports;
    this.childCustomers = childCustomers;
    this.showChooseCompanyButton = this.isUserParent && this.childCustomers.length > 1;
    this.displayReport();
  }

  public showChooseCompany(): void {
    this.bsModalRef = this.modalService.show(ChooseCompanyComponent, ModalSize.medium);
    this.bsModalRef.content.initForm(this.user, this.reports, this.childCustomers);

    this.subscriptions.push(
      this.bsModalRef.content.closeEvent.subscribe(() => {
        this.modalService.hide(this.bsModalRef);
      })
    );

    this.subscriptions.push(
      this.bsModalRef.content.saveEvent.subscribe((viewModel: ChooseCompanyViewModel) => {
        this.changeCustomer(viewModel.childCustomerId);
        this.modalService.hide(this.bsModalRef);
      })
    );
  }

  public changeCustomer(childCustomerId: number) {
    this.stateService.setEffectiveChildCustomerId(childCustomerId.toString());
    if (this.isUserInternal) {
      this.reportId = this.getReportIdForRole(this.role);
    }
    this.displayReport();
  };

  public handleWindowResize(): void {
    const newLayoutType = this.getReportLayoutType(window.innerWidth);
    const changeReport = newLayoutType !== this.reportLayoutType;
    this.reportLayoutType = newLayoutType;

    if (changeReport) {
      this.displayReport();
    }
  }

  public displayReport(callback: any = null): void {
    this.reportId = this.getReportIdForRole(this.role);
    this.reportLayoutType = this.getReportLayoutType(window.innerWidth);

    if (this.isUserInternal) {
      this.embedPowerBIReportInternal();
    } else if (this.isChildCustomerSelected) {
      this.embedPowerBIReportChild();
    } else {
      this.embedPowerBIReport();
    }

    if (callback) {
      callback();
    }
  }

  public getReportLayoutType(viewWidth: number): models.LayoutType {
    if (viewWidth <= 576) {
      return models.LayoutType.MobilePortrait;
    } else {
      return models.LayoutType.Master;
    }
  }

  public getReportIdForRole(role: string): string {
    const result = this.reports.filter(x => x.friendlyName === role);
    return result.length > 0 ? result[0].id : null;
  }

  public updateBookMark(): void {
    this.isPageBookmarked = !this.isPageBookmarked;
    this.user.userBookmark = this.isPageBookmarked ? this.reportBookmarkName : '';
    const appId = this.stateService.currentUser.appId;
    const userId = this.stateService.currentUser.userId;
    const bookmarkId = this.stateService.currentUser.userBookmark;
    this.subscriptions.push(
      this.reportsService.putBookmark(appId, userId, bookmarkId).subscribe(() => {
        this.logService.writeLine(`Bookmark updated to '${this.user.userBookmark}'`);
      }, () => {
        console.error('An error was encountered while updating the bookmark');
      })
    );
  }

  public embedPowerBIReport(): void {
    this.subscriptions.push(this.reportsService
      .getEmbedReport(this.user.customerCTidv1, this.reportId)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          this.embedBIReport(embedReport);
          this.report.on('loaded', event => {
            this.reportElement.nativeElement.classList.add('loaded');
          });
        },
        (error) => {
          this.reportElement.nativeElement.classList.add('loaded');
          this.showError = true;
          console.error('Get Embed Report Error:', error);
        }
      ));
  }

  public embedPowerBIReportChild(): void {
    this.subscriptions.push(this.reportsService
      .getChildEmbedReport(this.user.customerCTidv1, this.stateService.effectiveChildCustomerId, this.reportId)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          this.embedBIReport(embedReport);
          this.report.on('loaded', event => {
            this.reportElement.nativeElement.classList.add('loaded');
          });
        },
        (error) => {
          this.reportElement.nativeElement.classList.add('loaded');
          this.showError = true;
          console.error('Get Embed Report Error:', error);
        }
      ));
  }

  public embedPowerBIReportInternal(): void {
    const customerId = this.isInternalRoleSelected ? '' :
      this.isChildCustomerSelected ?
        this.stateService.effectiveChildCustomerId :
        this.stateService.effectiveParentCustomerId;

    this.subscriptions.push(this.reportsService
      .getInternalEmbedReport(customerId, this.reportId, this.role)
      .pipe(take(1))
      .subscribe(
        (embedReport: EmbedReportViewModel) => {
          this.embedBIReport(embedReport);
          this.report.on('loaded', event => {
            this.reportElement.nativeElement.classList.add('loaded');
          });
        },
        (error) => {
          this.reportElement.nativeElement.classList.add('loaded');
          this.showError = true;
          console.error('Get Embed Report Error:', error);
        }
      ));
  }

  public embedBIReport(embedReport: EmbedReportViewModel): void {
    this.embedToken = embedReport.embedToken;

    const config = this.reportsService.getIEmbedConfigurationBase(embedReport, this.reportLayoutType, this.user.userBookmark);
    this.report = this.reportsService.embedPowerBiReport(this.reportElement.nativeElement, config);

    this.report.off('loaded');
    this.report.on('loaded', () => {
      this.setTokenExpirationListener(-1) /* minutes before expiration */;
    });

    this.report.off('pageChanged');
    this.report.on('pageChanged', (newPage: CustomEvent) => {
      this.report.bookmarksManager.getBookmarks().then((pages: models.IReportBookmark[]) => {
        this.setBookmarkState(pages, newPage.detail.newPage);
        this.isBookmarkStateSet = true;
      });
    });

    this.report.off('error');
    this.report.on('error', (event) => {
      console.error('Report Display Error:', event.detail);
    });
  }

  public setTokenExpirationListener(minutesToRefresh = 2): void {
    const currentTime = Date.now();
    const expiration = Date.parse(this.embedToken.expiration);
    const safetyInterval = minutesToRefresh * 60 * 1000;
    const timeout = expiration - currentTime - safetyInterval;

    // if token already expired, generate new token and set the access token

    if (timeout <= 0) {
      this.displayReport(() => {
        this.logService.writeLine('displayReport() called to update the expired embed token');
      });
    } else {
      this.logService.writeLine('Report Embed Token will be updated in ' + timeout + ' milliseconds.');

      setTimeout(() => {
        this.displayReport(() => {
          this.logService.writeLine(['displayReport() called at the requested interval', timeout]);
        });
      }, timeout);
    }
  }

  public setBookmarkState(pages: models.IReportBookmark[], newPage: Page): void {
    const filtered = pages.filter(p => p.displayName === newPage.displayName);
    this.reportBookmarkName = filtered[0]?.name;
    this.isPageBookmarked = this.reportBookmarkName === this.user.userBookmark;
  }
}
