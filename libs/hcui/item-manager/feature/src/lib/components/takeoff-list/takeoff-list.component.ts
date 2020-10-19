import { Component, OnInit } from '@angular/core';
import { ItemManagerFacade, QuantityIs } from '@hcworkspace/hcui/item-manager/data-access';
import { PartViewModel } from '@hcworkspace/hcui/item-manager/data-access';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { ActivatedRoute } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';
import { TakeoffList } from '@hcworkspace/hcui/item-manager/data-access';
import {  take, map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';


@Component({
  selector: 'mep-takeoff-list',
  templateUrl: './takeoff-list.component.html',
  styleUrls: ['./takeoff-list.component.scss']
})
export class TakeoffListComponent implements OnInit {
  items: PartViewModel[] = [];
  breadCrumbData$: Observable<any>;
  selectedItemId$: Observable<string>;
  
  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private route: ActivatedRoute,
    private translocoService: TranslocoService) {
    
    this.onReorder = this.onReorder.bind(this);
    this.itemManagerFacade.setSelectedArea({ id: '', isItemList: false, type: AreaType.TakeoffList });

    this.selectedItemId$ = this.route.paramMap.pipe(
      map((paramMap) => paramMap.get('id'))
    );

    this.breadCrumbData$ = combineLatest(this.itemManagerFacade.takeoffLists$,this.selectedItemId$).pipe(take((1)));
  }

  ngOnInit() {
    this.breadCrumbData$.subscribe(([takeOffLists, selectedId]) => {
      this.populateNavItems(takeOffLists,selectedId);
    });
  }

  populateNavItems(takeOffLists: TakeoffList[], selectedId: string, ) {
    let crumbs = [];

    this.itemManagerFacade.setHeader("");
    
    crumbs.push({
      name: this.translocoService.translate("itemManager.takeoffLists"),
      path: '/mycontent/takeofflists'            
    });

    let selectedItem = takeOffLists.find(x => x.id === selectedId);
  
    if (selectedItem) {
      crumbs.push({ name: selectedItem.name, path: '' });
    }
  
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  

  onDragChange(e) {
    let visibleRows = e.component.getVisibleRows();
    let sourceNode = e.component.getNodeByKey(e.itemData.id);
    let targetNode = visibleRows[e.toIndex].node;

    while (targetNode && targetNode.data) {
      if (targetNode.data.id === sourceNode.data.id) {
        e.cancel = true;
        break;
      }
      targetNode = targetNode.parent;
    }
  }

  onReorder(e) {
    let visibleRows = e.component.getVisibleRows();
    let sourceData = e.itemData;
    let targetData = visibleRows[e.toIndex].data;

    let sourceIndex = this.items.indexOf(sourceData);
    let targetIndex = this.items.indexOf(targetData);

    this.items.splice(sourceIndex, 1);
    this.items.splice(targetIndex, 0, sourceData);
  }
}
