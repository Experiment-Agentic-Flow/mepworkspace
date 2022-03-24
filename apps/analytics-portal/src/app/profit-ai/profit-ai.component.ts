import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy, ElementRef } from '@angular/core';
import { NgxCsvParser, NgxCSVParserError } from 'ngx-csv-parser';
import { InterpreterMode } from './models/interpreter-mode';
import { ClassicUpload } from './models/classic-upload';
import { ClassicUploadSection } from './models/classic-upload-section';
import { Subscription } from 'rxjs';
import { PostEstimateResponse } from './models/post-estimate-response';
import { HttpErrorResponse } from '@angular/common/http';
import { EstimateRequest } from './models/estimate-request';
import { EstimateRequestValidatorComponent } from './components/estimate-request-validator/estimate-request-validator.component';
import * as models from 'powerbi-models';
import { Embed } from 'powerbi-client';
import { take } from 'rxjs/operators';
import { UserViewModel } from '../models/user-view-model';
import { ReportsService } from '../services/reports.service';
import { EmbedReportViewModel } from '../models/embed-report-view-model';
import { AccubidAnywhereService } from './services/accubid-anywhere.service';
import { AccubidClassicService } from './services/accubid-classic.service';
import { ProfitEstimationService } from './services/profit-estimation.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { StateService } from '../services/state.service';
import { SpinnerMode } from '../shared/spinner/models/spinner-mode';
import { ErrorService } from '../services/error.service';
import { ModalService, ModalSize } from '../services/modal.service';
import { ProfitProfileRequest } from './models/profit-profile-request';

@Component({
  selector: 'app-profit-ai',
  templateUrl: './profit-ai.component.html',
  styleUrls: ['./profit-ai.component.scss'],
})
export class ProfitAiComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('fileImportInput') fileImportInput: any;
  @ViewChild('powerBiElement', { read: ElementRef }) powerBiElement: ElementRef;

  public estimateId = '';
  public feedback = '';
  public interpreterMode = InterpreterMode.unknown;
  public powerBiEmbed: Embed = null;
  public reportLayoutType = models.LayoutType.Master;
  public selectedState = '';
  public showPowerBiError = false;
  public showPowerBiReport = false;
  public supportEmailAddress = '';
  public user: UserViewModel = null;
  public bsModalRef: BsModalRef;
  public subscriptions: Subscription[] = [];
  public isBusy = false;

  private readonly errorPostEstimateFailed = 'An error occurred while sending the Estimate. Please try again later.';
  private readonly errorUnrecognizedFile =
    "The file wasn't recognized as an Accubid export. " + 'Please review the instructions and try again.';
  private readonly progressText = 'Crunching lots of numbers! Give us just a second!';
  private readonly progressMode = SpinnerMode.profitAi;

  constructor(
    public stateService: StateService,
    public anywhereService: AccubidAnywhereService,
    public reportsService: ReportsService,
    public ngxCsvParser: NgxCsvParser,
    public classicService: AccubidClassicService,
    public profitEstimationService: ProfitEstimationService,
    public modalService: ModalService
  ) {
    this.user = stateService.currentUser;
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  public viewHistory(): void {
    this.embedProfitAiHistoryReport();
  }

  public sendEstimate(): void {
    const files: File[] = this.fileImportInput.nativeElement.files;

    if (files.length > 0) {
      this.parseUploadIntoArray(files[0]);
    }
  }

  public parseUploadIntoArray(file: File): void {
    this.stateService.showModalProgress(this.progressText, this.progressMode);
    this.isBusy = true;

    this.subscriptions.push(
      this.ngxCsvParser
        .parse(file, { header: false, delimiter: ',' })
        .pipe()
        .subscribe({
          next: (result: Array<Array<string>>) => this.handleUpload(result, file),
          error: (error: NgxCSVParserError) => this.handleError(error.message),
        })
    );
  }

  public handleUpload(array: Array<Array<string>>, file?: File): void {
    this.interpreterMode = this.getInterpreterMode(array[0]);
    if (this.interpreterMode === InterpreterMode.accubidClassic) {
      this.handleAccubidClassicUpload(array);
    } else if (this.interpreterMode === InterpreterMode.accubidAnywhere) {
      this.handleAccubidAnywhereUpload(array);
    } else if (this.interpreterMode === InterpreterMode.unknown) {
      this.handleUnknownUpload(file);
    }
  }

  public async handleUnknownUpload(file: File) {
    const estimateRequest = new EstimateRequest();
    estimateRequest.customerId = this.user.customerId;
    const fileContentString = await file.text();
    estimateRequest.payload = `{ csv: "${fileContentString}"}`;
    estimateRequest.payloadType = 'unknown';
    this.openValidator(estimateRequest);
    this.stateService.hideModalProgress();
    this.isBusy = false;
  }

  public handleAccubidClassicUpload(array: Array<Array<string>>) {
    const payload = this.parseAccubidClassicUpload(array);
    const estimateRequest = this.classicService.getEstimateRequest(payload, this.user.customerId);
    this.openValidator(estimateRequest);
    this.stateService.hideModalProgress();
    this.isBusy = false;
  }

  public handleAccubidAnywhereUpload(array: Array<Array<string>>) {
    try {
      const payload = this.anywhereService.parseAccubidAnywhereUpload(array);
      const estimateRequest = this.anywhereService.getEstimateRequest(payload, this.user.customerId);
      this.openValidator(estimateRequest);
      this.stateService.hideModalProgress();
      this.isBusy = false;
    } catch (error) {
      this.feedback = error;
      this.stateService.hideModalProgress();
      this.isBusy = false;
    }
  }

  public parseAccubidClassicUpload(array: any[]): ClassicUpload {
    const result = new ClassicUpload();
    let section: ClassicUploadSection = null;
    array.forEach((row) => {
      const rowSection = this.classicService.getClassicUploadSection(row[0], section);
      if (section !== rowSection) {
        section = rowSection;
      } else {
        this.classicService.insertData(row, result, section);
      }
    });

    return result;
  }

  public postEstimate(estimateRequest: EstimateRequest): void {
    // Enforcing a maximum string length for jobDescription
    estimateRequest.jobDescription = estimateRequest.jobDescription?.substring(0, 400);

    this.subscriptions.push(
      this.profitEstimationService.postEstimate(estimateRequest).subscribe(
        (postEstimateResponse: PostEstimateResponse) => {
          const profitProfileRequest = new ProfitProfileRequest();

          profitProfileRequest.estimateId = postEstimateResponse.estimateId;
          profitProfileRequest.uploadDate = postEstimateResponse.uploadDate;
          profitProfileRequest.uuid = this.user.userId;
          profitProfileRequest.email = this.user.email;

          this.handlePostEstimateResponse(profitProfileRequest);
        },
        (error: HttpErrorResponse) => {
          this.handleError(this.errorPostEstimateFailed);
          ErrorService.handleHttpErrorResponse(error);
        }
      )
    );
  }

  public handlePostEstimateResponse(postEstimateResponse: ProfitProfileRequest) {
    this.estimateId = postEstimateResponse.estimateId;
    this.subscriptions.push(
      this.profitEstimationService.postProfitProfile(postEstimateResponse).subscribe(
        () => {
          this.embedProfitAiReport(() => {
            this.stateService.hideModalProgress();
          });
        },
        (error: HttpErrorResponse) => {
          this.handleError(error.error);
          ErrorService.handleHttpErrorResponse(error);
        }
      )
    );
  }

  public handleError(error: string): void {
    console.error('Error', error);
    this.feedback = error;
    this.stateService.hideModalProgress();
    this.isBusy = false;
  }

  public startOver(): void {
    this.feedback = '';
  }

  public getInterpreterMode(firstRow: Array<string>): InterpreterMode {
    let result = InterpreterMode.unknown;

    if (firstRow[0] === 'Job Name') {
      result = InterpreterMode.accubidClassic;
    } else if (firstRow[0] === 'Info') {
      result = InterpreterMode.accubidAnywhere;
    }

    return result;
  }

  public openValidator(viewModel: EstimateRequest): void {
    this.bsModalRef = this.modalService.show(EstimateRequestValidatorComponent, ModalSize.medium);
    this.bsModalRef.content.initForm(viewModel);

    this.subscriptions.push(
      this.bsModalRef.content.closeEvent.subscribe(() => {
        this.closeModal();
      })
    );

    this.subscriptions.push(
      this.bsModalRef.content.validationEvent.subscribe((estimateRequest: EstimateRequest) => {
        this.closeModal();
        this.stateService.showModalProgress(this.progressText, this.progressMode);
        this.postEstimate(estimateRequest);
        this.isBusy = true;
      })
    );
  }

  public closeModal(): void {
    this.modalService.hide(this.bsModalRef);
  }

  public embedProfitAiReport(callback: any = null): void {
    this.subscriptions.push(
      this.reportsService
        .getProfitAiReport(this.estimateId)
        .pipe(take(1))
        .subscribe(
          (embedReport: EmbedReportViewModel) => {
            this.embedPowerBiReport(embedReport);
            if (callback) {
              callback();
            }
          },
          (error) => {
            this.handleError(error.CustomerId[0]);
            ErrorService.handleHttpErrorResponse(error);
          }
        )
    );
  }

  public embedProfitAiHistoryReport(callback: any = null): void {
    this.subscriptions.push(
      this.reportsService
        .getProfitAiHistoryReport(this.user.customerCTidv1)
        .pipe(take(1))
        .subscribe(
          (embedReport: EmbedReportViewModel) => {
            this.embedPowerBiReport(embedReport);
            if (callback) {
              callback();
            }
          },
          (error) => {
            this.handleError(error.CustomerId[0]);
            ErrorService.handleHttpErrorResponse(error);
          }
        )
    );
  }

  public embedPowerBiReport(embedReport: EmbedReportViewModel): void {
    this.reportsService.resetHtmlElement(this.powerBiElement.nativeElement);

    this.showPowerBiReport = true;
    const config = {
      type: 'report',
      id: embedReport.id,
      embedUrl: embedReport.embedUrl,
      accessToken: embedReport.embedToken?.token,
      tokenType: models.TokenType.Embed,
      permissions: models.Permissions.Read,
      viewMode: models.ViewMode.View,
      settings: {
        localeSettings: {
          language: 'en',
          formatLocale: 'en',
        },
        layoutType: this.reportLayoutType,
        navContentPaneEnabled: false,
        filterPaneEnabled: false,
      },
    };

    this.powerBiEmbed = this.reportsService.embedReportInHtmlElement(this.powerBiElement.nativeElement, config);

    if (this.powerBiEmbed.iframe !== undefined) {
      this.powerBiEmbed.iframe.style.borderWidth = '0px';
    }

    // Removed the loaded event listener if it exists
    this.powerBiEmbed.off('loaded');

    // Add event handler for token expiration
    this.powerBiEmbed.on('loaded', () => {
      this.setTokenExpirationListener(embedReport.embedToken.expiration, -1) /* minutes before expiration */;
    });

    this.powerBiEmbed.on('error', (event) => {
      console.error('Report Display Error:', event.detail);
      this.showPowerBiError = true;
      this.powerBiEmbed.off('error');
    });
  }

  public setTokenExpirationListener(expiration: string, minutesToRefresh = 2) {
    // get current time
    const currentTime = Date.now();
    const expirationDate = Date.parse(expiration);
    const safetyInterval = minutesToRefresh * 60 * 1000;
    // time until token refresh in milliseconds
    const timeout = expirationDate - currentTime - safetyInterval;

    // if token already expired, generate new token and set the access token
    if (timeout <= 0) {
      this.embedProfitAiReport();
    } else {
      setTimeout(() => {
        this.embedProfitAiReport();
      }, timeout);
    }
  }

  public toggleShowPowerBiReport(): void {
    this.showPowerBiReport = !this.showPowerBiReport;
  }

  public printReport() {
    this.reportsService.printProfitAiReport(this.powerBiElement.nativeElement);
  }
}
