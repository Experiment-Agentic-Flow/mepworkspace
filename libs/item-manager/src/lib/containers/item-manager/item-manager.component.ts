import {ActiveArea} from '../../models/active-area';
import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit, ViewChild } from '@angular/core';
import { takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';
import { DxPopupComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Observable } from 'rxjs';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {

  

  alive = true;
  activeElement: string;
  activeElementUpdated: boolean;
  isBenignClick: boolean; // clicks that are "OK" that should not deactive items, folders, modals (like when click delete button etc)
  isWindowClick: boolean; // track clicks that should trigger deactivate items, folders, modals, etc
  currentFolderId: string;
  hasNewElement: boolean; // controls auto-scrolling when new element is present
    
  childFolders: ItemManagerObject[];
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  showList = false;
  breadcrumbArray = [];
  navDataItems$: Observable<{ name: string, path: string}[]>;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private route: ActivatedRoute) {
      
      
    this.navDataItems$ = of([
      {
        path: "/itemmanager",
        name: this.translocoService.translate('sidebar.itemLibrary'),
        area: ActiveArea.ItemLibrary
      }
    ])
  }

  ngOnInit() {
    this.itemManagerFacade.currentFolderInfo$
    .pipe(takeWhile(() => this.alive))
    .subscribe(ItemManagerObject => {
      this.populateBreadcrumbs(ItemManagerObject);
    });

    this.route.paramMap.subscribe(pMap => { 
      const listId = pMap.get('listId'); 
      this.showList = listId !== null && listId.length > 0; 
    })

  }
 
  populateBreadcrumbs(ItemManagerObject: ItemManagerObject) {
    let crumbs = [];
    for(let i = ItemManagerObject.parentFolders.length - 1; i >=0; i--) {
      crumbs.push({
        name: ItemManagerObject.parentFolders[i].name,
        path: (i == ItemManagerObject.parentFolders.length - 1) ? '/itemmanager/' : '/itemmanager/' + ItemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      })
    }

      this.breadcrumbArray = crumbs;
  }

  editButtonClick() {
    
  }

  deleteButtonClick() {
    this.isBenignClick = true;
  }

  newFolderButtonClick() {
    
  }

  newItemListButtonClick() {
    
  }
  
  

 

 

  
  
}
