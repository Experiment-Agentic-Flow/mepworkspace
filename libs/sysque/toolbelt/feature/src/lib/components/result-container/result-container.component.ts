import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {BehaviorSubject, Observable, Subscription } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import { IResultContainerFacade, RESULT_CONTAINER_FACADE_TOKEN } from '../../../../../../../sysque/toolbelt/data-access/src/lib/domain/facades-models/result-container-facade-interface';

@Component({
  selector: 'hcworkspace-result-container',
  templateUrl: './result-container.component.html',
  styleUrls: ['./result-container.component.scss'],
})
export class ResultContainerComponent implements OnInit {
  resultInformation : ResultInformation[] = [];
  resultInformationSub$ : Subscription;
  treeViewResultInformationSub$ : Subscription;
  lastCurateSearchQuery: CurateSearchVm;
  storageEvent$:any;
  resultSize='0';
  //resultSize$= new BehaviorSubject<string>('0');
  constructor(@Inject(RESULT_CONTAINER_FACADE_TOKEN)public resultContainerFacade: IResultContainerFacade){
  }

  ngOnInit(): void {
    window.addEventListener('storage', this.onLocalStorageChange);
    this.resultContainerFacade.selectLastCurateSearchQuery().subscribe((data)=>this.lastCurateSearchQuery = data);
    this.resultContainerFacade.notifySelectorChange$.subscribe((data) => {
    this.resultContainerFacade.result$.subscribe((data) => {
        this.resultInformation = data??[];
                
      });
    });

    this.resultContainerFacade.selectCurateSearchResultLength().subscribe((data) => {
      this.resultSize = data;

      console.log(`result size ${data}`);
      
    });
  }
 getLenght(){
  return localStorage.getItem('resultLenght');
 }

 
 onLocalStorageChange(event: StorageEvent) {
  // Check if the change occurred in localStorage and handle it
console.log(event);

  if(event.newValue === "25"){
    this.resultSize =  '1';
  }
  if(event.newValue === '50'){
    this.resultSize =  '2';
  }
  if(event.newValue === '75'){
    this.resultSize =  '3';
  }
  if(event.newValue === '100'){
    this.resultSize =  '4';
  }
   

    console.log(`LocalStorage ke: ${this.resultSize}`);
  }

  getNext(){
    this.resultContainerFacade.getNext(this.lastCurateSearchQuery, this.resultInformation.length);
  }

  itemClick(e:any){
    console.log(e.itemData.text);
  }

}