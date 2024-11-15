import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import { filter, take, withLatestFrom } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoDirective,
    PowerBIEmbedModule,
    HcuiSharedReportsDataAccessModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportsComponent implements OnDestroy {
  reportClass = 'report-container';
  private language;
  private currencySymbol;

  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  parametersValue: IPaginatedReportParameter[] = [];
  private powerBi = new pbi.service.Service(
    pbi.factories.hpmFactory,
    pbi.factories.wpmpFactory,
    pbi.factories.routerFactory
  );

  isSpinnerVisible = true;
  constructor(
    private reportFacade: ReportsFacade,
    private estimatesApi: EstimatesApi,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {
    this.language = this.translocoService.getActiveLang();
    this.estimatesApi.selectedEstimate$
      .pipe(
        withLatestFrom(this.reportFacade.closeoutFinalPrice$),
        filter(([selectedEstimate, _]) => !!selectedEstimate),
        take(1)
      )
      .subscribe(([selectedEstimate, closeoutFinalPrice]) => {
        this.currencySymbol = Intl.NumberFormat(this.language, {
          style: 'currency',
          currency: selectedEstimate.currency.toString(),
          currencyDisplay: 'narrowSymbol',
        })
          .formatToParts()
          .find((part) => part.type === 'currency').value;
        this.reportFacade.createQuotationReport(
          selectedEstimate.id,
          selectedEstimate.estimateid,
          selectedEstimate.name,
          closeoutFinalPrice,
          this.currencySymbol
        );
      });

    this.reportFacade.reportConfiguration$
      .pipe(
        withLatestFrom(this.reportFacade.quotationId$),
        filter(([response, quotationId]) => !!response && !!quotationId),
        take(1)
      )
      .subscribe(([response, quotationId]) => {
        console.log('response token', response.embedToken.token);
        console.log('response expiration', response.embedToken.expiration);
        this.isSpinnerVisible = false;
        this.reportConfiguration = {
          ...this.reportConfiguration,
          accessToken: response.embedToken.token,
          id: response.id,
          embedUrl: response.embedUrl,
          parameterValues: [
            { name: 'QuotationId', value: quotationId },
            { name: 'Language', value: this.language },
          ],
        };
      });

    this.reportFacade.refreshTokenSuccess$.pipe(takeUntilDestroyed()).subscribe((response) => {
      console.log('response after refresh token', response.embedToken.token);
      console.log('response after refresh expiration', response.embedToken.expiration);
      this.reportConfiguration = {
        ...this.reportConfiguration,
        accessToken: response.embedToken.token,
      };

      const reportContainer = document.getElementById('embedPaginatedReport');
      if (reportContainer) {
        this.powerBi.reset(reportContainer);
        this.powerBi.embed(reportContainer, this.reportConfiguration);
      }
    });

    this.reportFacade.createQuotationReportFailure$.pipe(takeUntilDestroyed()).subscribe((response) => {
      this.isSpinnerVisible = false;
      this.toastService.error(this.translocoService.translate('reports.createReportFailure'));
      console.error('Error creating report:', response.error);
    });
  }

  ngOnDestroy(): void {
    this.reportFacade.resetReportConfiguration();
  }
}
