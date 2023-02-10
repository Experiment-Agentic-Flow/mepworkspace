import { Component, OnInit } from '@angular/core';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import mockData from './../../assets/json/mockdata.json';

@Component({
  selector: 'mep-sxui-upload-price-file',
  templateUrl: './upload-price-file.component.html',
  styleUrls: ['./upload-price-file.component.scss'],
})
export class UploadPriceFileComponent implements OnInit {
  isUploadPopupVisible$: Observable<boolean>;
  priceColumnsList: any;
  public uploadedFile = [];

  constructor(
    private manageContractorsFacade: ManageContractorsFacade
  ) { }

  ngOnInit() {
    this.isUploadPopupVisible$ = this.manageContractorsFacade.isUploadPopupVisible$;
    this.priceColumnsList = mockData.priceColumnsListMockData;
  }

  onUploadPopUpClose() {
    const uploadPopupRequest: UploadPopupRequest = {
      flag: false
    };
    this.manageContractorsFacade.closeUploadPopUp(uploadPopupRequest);
  }
  
  public clearEvent(event: any): void {
    event.target.value = '';
  }

  public fileHandler(event: any): void {
    this.uploadedFile = [];
    const file: File = event.target.files[0];
    this.uploadedFile.push(file);
  }

  public onFileDropped(event: any): void {
    this.uploadedFile = [];
    const file: File = event[0];
    this.uploadedFile.push(file);
  }

  public onRemoveFile(): void {
    this.uploadedFile = [];
  }

  mousewheel(e: any) { 
    e.stopPropagation();
  }
}
