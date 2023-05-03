import { Component, OnInit } from '@angular/core';
import {
  Price,
  Branch,
  PriceFileUploadPopupRequest,
} from '@hcworkspace/sxui/price-file-processing/model';
import mockData from './../../assets/json/mockdata.json';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { TranslocoService } from '@ngneat/transloco';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-price-file-upload',
  templateUrl: './price-file-upload.component.html',
  styleUrls: ['./price-file-upload.component.scss'],
})
export class PriceFileUploadComponent implements OnInit {
  translationBaseSelector: string = 'priceFileProcessing.priceFileProcessingListGrid';
  branchesList: Branch[] = mockData.branchesListMockData;
  priceColumnsList: Price[] = mockData.priceColumnsListMockData;
  public uploadedFile = [];
  isProgressBar: boolean = false;
  progressValue: number = 0;
  fileName: string = '';
  intialValue: number = 0;
  maxValue: number = 100;
  selectedCompanyBranch: number;
  selectedPriceColumn: number;
  isMultiplePriceColumnEnabled = false;
  isPriceFileUploadPopupVisible$: Observable<boolean>;

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private priceFileProcessingFacade: PriceFileProcessingFacade
  ) {}

  ngOnInit() {
    this.isPriceFileUploadPopupVisible$ = this.priceFileProcessingFacade.isPriceFileUploadPopupVisible$;
  }

  public fileDropOrUpload(event: any, isDraggable) {
    this.isProgressBar = true;
    const file: File = isDraggable ? event[0] : event.target.files[0];
    this.fileName = isDraggable ? event[0].name : event.target.files[0].name;
    this.uploadedFile = [];

    /**
     * As of now setInterval() is used for adding progress value, once API integration done, will remove this method
     */

    let interval = setInterval(() => {
      if (this.progressValue < this.maxValue) {
        this.progressValue = this.progressValue + 25;
      } else {
        this.uploadedFile.push(file);
        this.isProgressBar = false;
        this.progressValue = 0;
        clearInterval(interval);
      }
    }, 500);
  }

  disableUploadDiv() {
    if (this.uploadedFile.length > 0) {
      return 'disable-import';
    }
  }
  public clearEvent(event: any): void {
    event.target.value = '';
  }

  public onRemoveFile(): void {
    this.uploadedFile = [];
    this.isMultiplePriceColumnEnabled = false;
    this.selectedPriceColumn = null;
  }
  disabledUploadButton() {
    return this.uploadedFile.length ? false : true;
  }

  multiplePriceColumnToggled(event) {
    this.isMultiplePriceColumnEnabled = event.value;
  }

  onUploadDialogClose() {
    this.closePopup();
    this.toastService.error(
      this.getTranslatedValue(this.translationBaseSelector + '.uploadCanceled'),
      'priceFileProcessingFileUploadToastError'
    );
  }

  onUpload() {
    this.closePopup();
    this.toastService.success(
      this.getTranslatedValue(this.translationBaseSelector + '.uploadSuccessful'),
      'priceFileProcessingFileUploadToastSuccess'
    );
  }

  getTranslatedValue(key: string) {
    return this.translocoService?.translate(key);
  }

  closePopup() {
    const priceFileUploadPopupRequest: PriceFileUploadPopupRequest = {
      flag: false,
    };
    this.priceFileProcessingFacade.openPriceFileUploadPopUp(priceFileUploadPopupRequest);
  }

  getUploadDisableStatus() {
    if (
      this.selectedCompanyBranch &&
      this.uploadedFile.length > 0 &&
      (this.isMultiplePriceColumnEnabled ? true : this.selectedPriceColumn)
    ) {
      return false;
    } else {
      return true;
    }
  }
}
