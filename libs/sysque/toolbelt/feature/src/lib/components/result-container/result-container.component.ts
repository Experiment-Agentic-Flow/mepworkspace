import { ChangeDetectorRef, Component, ElementRef, Inject,OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import {
  IResultContainerFacade,
  RESULT_CONTAINER_FACADE_TOKEN,
} from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/result-container-facade-interface';
import { SysqueProgressBarComponent } from 'libs/sysque/shared/ui/src/lib/components/sysque-progress-bar/sysque-progress-bar.component';
import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';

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
  //storageEvent$: any;
  // resultSize = '0';
  // resultSize$:Observable<string>;
  value = '0';
  visibility = false;
  
  @ViewChild('sysqueProgress') progressBar: SysqueProgressBarComponent;


  constructor(@Inject(RESULT_CONTAINER_FACADE_TOKEN) public resultContainerFacade: IResultContainerFacade,  private localStorage: LocalStorageService) {
  }

  ngOnInit(): void {
    this.localStorage.localStorageUpdate$.subscribe((key) => {
      if(key === 'resultLength'){
      const resultLength = this.localStorage.getStorage('resultLength');
      this.value = resultLength;
      if(resultLength !== '100'){
        this.visibility = true;
      }
      else{
        this.visibility = false;
      }
      }

      if(key === 'resultState'){
        const state = this.localStorage.getStorage('resultState');
        if(state === 'true'){
          this.visibility = true;
        }
        else{
          this.visibility = false;
        }
      }
    });
    this.resultContainerFacade.selectLastCurateSearchQuery().subscribe((data) => (this.lastCurateSearchQuery = data));
    this.resultContainerFacade.notifySelectorChange$.subscribe((data) => {
      this.resultContainerFacade.result$.subscribe((data) => {
        this.resultInformation = data ?? [];
      });
    });
  }

  

  getNext() {
    this.resultContainerFacade.getNext(this.lastCurateSearchQuery, this.resultInformation.length);
  }

  itemClick(e: any) {
    console.log(e.itemData.text);
  }
}
