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
  
}
