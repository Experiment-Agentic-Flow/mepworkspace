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

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../src/environments/environment';
import { NgxPowerBiService } from 'ngx-powerbi';
import { IEmbedConfiguration } from 'powerbi-client';
import { EmbedReportViewModel } from '../models/embed-report-view-model';
import { ReportViewModel } from '../models/report-view-model';
import { Embed } from 'embed';
import * as pbi from 'powerbi-client';
import { ErrorService } from './error.service';
import * as models from 'powerbi-models';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private powerBiService: NgxPowerBiService;

  constructor(public http: HttpClient) {
    this.powerBiService = new NgxPowerBiService();
  }

  public getEmbedReport(customerId: string, reportId: string): Observable<EmbedReportViewModel> {
    const apiUrl = this.getUrlForEmbedReport(
      customerId,
      reportId
    );
    return this.http
      .get<EmbedReportViewModel>(apiUrl)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getChildEmbedReport(customerId: string, childCustomerId: string, reportId: string): Observable<EmbedReportViewModel> {
    const apiUrl = this.getUrlForChildEmbedReport(
      customerId,
      childCustomerId,
      reportId
    );
    return this.http
      .get<EmbedReportViewModel>(apiUrl)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getInternalEmbedReport(customerId: string, reportId: string, currentRole: string): Observable<EmbedReportViewModel> {
    const apiUrl = this.getUrlForInternalEmbedReport(customerId, reportId, currentRole);
    return this.http
      .get<EmbedReportViewModel>(apiUrl)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getAllReports(currentRole: string, isPremium: boolean) {
    const reportsUrl = environment.reportServiceUrl + 'Reports/Roles/' + currentRole + '/AllReports?Premium=' + isPremium;
    return this.http
      .get<ReportViewModel[]>(reportsUrl)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getProfitAiReport(estimateId: string): Observable<EmbedReportViewModel> {
    const reportsUrl = this.getUrlForProfitAIReport(estimateId);
    return this.http
      .get<EmbedReportViewModel>(reportsUrl)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getProfitAiHistoryReport(customerId: string): Observable<EmbedReportViewModel> {
    const reportsUrl = this.getUrlForProfitAiHistoryReport(customerId);
    return this.http
      .get<EmbedReportViewModel>(reportsUrl)
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getUrlForEmbedReport(customerId: string, reportId: string): string {
    return `${environment.reportServiceUrl}Reports/Customers/${customerId}/${reportId}`;
  }

  public getUrlForChildEmbedReport(customerId: string, childCustomerId: string, reportId: string): string {
    return `${environment.reportServiceUrl}Reports/Customers/${customerId}/${reportId}?ChildCustomerId=${childCustomerId}`;
  }

  public getUrlForInternalEmbedReport(customerId: string, reportId: string, currentRole: string): string {
    return `${environment.reportServiceUrl}Reports/Internal/Roles/${currentRole}/${reportId}?customerId=${customerId}`;
  }

  public getUrlForProfitAIReport(estimateId: string): string {
    return `${environment.reportServiceUrl}Reports/ProfitAI/${estimateId}`;
  }

  public getUrlForProfitAiHistoryReport(customerId: string): string {
    return `${environment.reportServiceUrl}Reports/ProfitAI/History/${customerId}`;
  }

  public embedReportInHtmlElement(htmlElement: HTMLElement, config: IEmbedConfiguration): Embed {
    return this.powerBiService.embed(htmlElement, config);
  }

  public resetHtmlElement(htmlElement: HTMLElement): void {
    this.powerBiService.reset(htmlElement);
  }

  public printProfitAiReport(element: HTMLElement) {
    const powerbi = new pbi.service.Service(pbi.factories.hpmFactory, pbi.factories.wpmpFactory, pbi.factories.routerFactory);
    const report = powerbi.get(element) as pbi.Report;
    report.print();
  }

  public putBookmark(appId: string, userId: string, bookmarkId: string) {
    const url = `${environment.reportServiceUrl}Bookmark/${appId}/${userId}`;
    return this.http.put(url, { bookmarkId })
      .pipe(catchError(ErrorService.handleHttpErrorResponse));
  }

  public getIEmbedConfigurationBase(embedReport: EmbedReportViewModel,
    layoutType: models.LayoutType = models.LayoutType.Master,
    bookmarkName: string = null): models.IEmbedConfigurationBase {
    let result = {
      type: 'report',
      id: embedReport.id,
      embedUrl: embedReport.embedUrl,
      accessToken: embedReport.embedToken.token,
      tokenType: models.TokenType.Embed,
      permissions: models.Permissions.Read,
      viewMode: models.ViewMode.View,
      settings: {
        localeSettings: {
          language: 'en',
          formatLocale: 'en',
        },
        layoutType,
        navContentPaneEnabled: false,
        filterPaneEnabled: false,
      }
    } as models.IEmbedConfigurationBase;

    if (bookmarkName !== null) {
      result = {
        ...result,
        bookmark: {
          name: bookmarkName
        }
      } as any;
    }

    return result;
  }

  public embedPowerBiReport(nativeElement: HTMLElement, config: models.IEmbedConfigurationBase): any {
    this.resetHtmlElement(nativeElement);
    const result: any = this.powerBiService.embed(nativeElement, config);
    result.iframe.style.borderWidth = 0;

    return result;
  }
}
