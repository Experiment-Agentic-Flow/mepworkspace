import { Component, OnInit, OnDestroy } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { UploadPopupRequest, Contractor, Price } from '@hcworkspace/sxui/manage-contractors/model';
import { Observable, Subject } from 'rxjs';
import mockData from './../../assets/json/mockdata.json';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-sxui-upload-price-file',
  templateUrl: './upload-price-file.component.html',
  styleUrls: ['./upload-price-file.component.scss'],
  standalone: false,
})
export class UploadPriceFileComponent implements OnInit, OnDestroy {
  isUploadPopupVisible$: Observable<boolean>;
  priceColumnsList: Price[];
  public uploadedFile = [];
  uploadPriceData: Contractor;
  isProgressBar: boolean = false;
  progressValue: number = 0;
  selectedPrice: number;
  fileName: string = '';
  intialValue: number = 0;
  maxValue: number = 100;
  newPriceName: string = '';
  showNewPriceColumnPopUp: boolean = false;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private manageContractorsFacade: ManageContractorsFacade) {}

  ngOnInit() {
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.priceColumnsList = mockData.priceColumnsListMockData;
    this.manageContractorsFacade.uploadPriceData$.pipe(takeUntil(this.unsubscribe$)).subscribe((res: Contractor) => {
      this.uploadPriceData = res;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onUploadPopUpClose() {
    const uploadPopupRequest: UploadPopupRequest = {
      flag: false,
      data: null,
    };
    this.manageContractorsFacade.closeUploadPopUp(uploadPopupRequest);
  }

  public clearEvent(event: any): void {
    event.target.value = '';
  }

  public fileDrapOrUpload(event: any, isDraggable) {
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

  public onRemoveFile(): void {
    this.uploadedFile = [];
  }

  disableUploadDiv() {
    if (this.uploadedFile.length > 0 || this.selectedPrice == null) {
      return 'disable-upload';
    }
  }

  mousewheel(e: any) {
    e.stopPropagation();
  }

  onAddNewPriceColumn() {
    this.showNewPriceColumnPopUp = true;
    this.newPriceName = '';
  }

  onNewPricePopupClose() {
    this.showNewPriceColumnPopUp = false;
  }

  onSubmitNewPriceColumn() {
    this.showNewPriceColumnPopUp = false;
    let obj = { id: this.priceColumnsList[this.priceColumnsList.length - 1].id + 1, name: this.newPriceName };
    this.priceColumnsList = [...this.priceColumnsList, obj];
  }

  disabledUploadButton() {
    if (this.uploadedFile.length && this.selectedPrice) {
      return false;
    } else {
      return true;
    }
  }
}
