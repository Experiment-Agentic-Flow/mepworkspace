import {  Component, Inject,OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import {
  IResultContainerFacade,
  RESULT_CONTAINER_FACADE_TOKEN,
} from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/result-container-facade-interface';

@Component({
  selector: 'hcworkspace-result-container',
  templateUrl: './result-container.component.html',
  styleUrls: ['./result-container.component.scss'],
})
export class ResultContainerComponent implements OnInit {
  resultInformation: ResultInformation[] = [];
  resultInformationSub$: Subscription;
  treeViewResultInformationSub$: Subscription;
  lastCurateSearchQuery: CurateSearchVm;
  value = '0';
  visibility = false;

  constructor(@Inject(RESULT_CONTAINER_FACADE_TOKEN) public resultContainerFacade: IResultContainerFacade) {
  }

  
  ngOnInit(): void {
    this.subscribeToLocalStorageUpdates();
    this.subscribeToLastCurateSearchQuery();
    this.subscribeToSelectorChanges();
  }
  
   subscribeToLocalStorageUpdates() {
    this.resultContainerFacade.getLocalStorageUpdate().subscribe((key) => {
      switch (key) {
        case 'resultLength':
          this.handleResultLengthUpdate();
          break;
        case 'resultState':
          this.handleResultStateUpdate();
          break;
      }
    });
  }
  
   handleResultLengthUpdate() {
    const resultLength = this.resultContainerFacade.getLocalStorageItem('resultLength');
    this.value = resultLength;
    this.visibility = resultLength !== '100';
  }
  
   handleResultStateUpdate() {
    const state = this.resultContainerFacade.getLocalStorageItem('resultState');
    this.visibility = state === 'true';
  }
  
   subscribeToLastCurateSearchQuery() {
    this.resultContainerFacade.selectLastCurateSearchQuery().subscribe(
      (data) => (this.lastCurateSearchQuery = data)
    );
  }
  
   subscribeToSelectorChanges() {
    this.resultContainerFacade.notifySelectorChange$.subscribe(() => {
      this.resultContainerFacade.result$.subscribe(
        (data) => (this.resultInformation = data ?? [])
      );
    });
  }
  
  getNext() {
    this.resultContainerFacade.getNext(this.lastCurateSearchQuery, this.resultInformation.length);
  }

  itemClick(e: any) {
    console.log(e.itemData.text);
  }
}
