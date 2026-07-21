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
import { Observable, of } from 'rxjs';
import { Embed } from 'embed';
import { EmbedReportViewModel } from '../../../src/app/models/embed-report-view-model';
import { ReportViewModel } from '../../../src/app/models/report-view-model';
import { MockFactory } from '../mock-factory';
import { MockEmbed } from './mock-embed';
import * as models from 'powerbi-models';
import { MockPowerBiService } from './mock-powerbi-service';
import { Paginated } from '@hcworkspace/sxui/orders/model';

@Injectable({
  providedIn: 'root',
})
export class MockReportsService {
  constructor() {}

  public getEmbedReport(): Observable<EmbedReportViewModel> {
    return of(MockFactory.getMockEmbedReportViewModel());
  }

  public getAlertEmbedReport(): Observable<EmbedReportViewModel> {
    return of(MockFactory.getMockEmbedReportViewModel());
  }

  public getChildEmbedReport(): Observable<EmbedReportViewModel> {
    return of(MockFactory.getMockEmbedReportViewModel());
  }

  public getInternalEmbedReport(): Observable<EmbedReportViewModel> {
    return of(MockFactory.getMockEmbedReportViewModel());
  }

  public getCommodityForecast(): Observable<EmbedReportViewModel> {
    return of(MockFactory.getMockEmbedReportViewModel());
  }

  public getCommodities(): Observable<Paginated<string>> {
    return of({} as Paginated<string>);
  }
  /*
  public getAllReports(): Observable<ReportViewModel[]> {
    return of([]);
  } */

  public getUrlForEmbedReport(): string {
    return `fake/url/for/getUrlForEmbedReport`;
  }

  public getUrlForChildEmbedReport(): string {
    return `fake/url/for/getUrlForChildEmbedReport`;
  }

  public getUrlForInternalEmbedReport(): string {
    return `fake/url/for/getUrlForInternalEmbedReport`;
  }

  public embedReportInHtmlElement(): Embed {
    return new MockEmbed() as unknown as Embed;
  }

  public resetHtmlElement(): void {}

  public putBookmark(appId: string, userId: string, bookmarkId: string): Observable<any> {
    return of({});
  }

  public getIEmbedConfigurationBase(
    embedReport: EmbedReportViewModel,
    layoutType: models.LayoutType = models.LayoutType.Master,
    bookmarkName: string = null
  ): models.IEmbedConfigurationBase {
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
      },
    } as models.IEmbedConfigurationBase;

    if (bookmarkName !== null) {
      result = {
        ...result,
        bookmark: {
          name: bookmarkName,
        },
      } as any;
    }

    return result;
  }

  public embedPowerBiReport(nativeElement: HTMLElement, config: models.IEmbedConfigurationBase): any {
    const powerBiService = new MockPowerBiService();
    return powerBiService.embed(nativeElement, config);
  }

  public resetEmbedToken(embedContainer: HTMLElement, newReport: EmbedReportViewModel) {}
}
