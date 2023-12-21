import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {Subscription } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import { IResultContainerFacade, RESULT_CONTAINER_FACADE_TOKEN } from '@hcworkspace/sysque/toolbelt/data-access';

@Component({
  selector: 'hcworkspace-result-container',
  templateUrl: './result-container.component.html',
  styleUrls: ['./result-container.component.scss'],
})
export class ResultContainerComponent implements OnInit, OnDestroy {
  resultInformation : ResultInformation[] = [];
  resultInformationSub$ : Subscription;
  treeViewResultInformationSub$ : Subscription;
  lastCurateSearchQuery: CurateSearchVm;
  storageEvent$:any;
  constructor(@Inject(RESULT_CONTAINER_FACADE_TOKEN)private resultContainerFacade: IResultContainerFacade){
    
  }

  ngOnInit(): void {
    this.resultContainerFacade.selectLastCurateSearchQuery().subscribe((data)=>this.lastCurateSearchQuery = data);
    this.resultContainerFacade.notifySelectorChange$.subscribe((data) => {
      this.treeViewResultInformationSub$ = this.resultContainerFacade.result$.subscribe((data) => {
        this.resultInformation = data??[];        
      });
    });
  }

  ngOnDestroy(): void {
    this.resultInformationSub$.unsubscribe();
    this.treeViewResultInformationSub$.unsubscribe();
  }

  getNext(){
    this.resultContainerFacade.getNext(this.lastCurateSearchQuery, this.resultInformation.length);
  }

  itemClick(e:any){
    console.log(e.itemData.text);
  }

}