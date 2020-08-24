import { Component, OnInit, AfterViewInit, EventEmitter, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { ActivatedRoute } from '@angular/router';
import { ActiveArea } from '@hcworkspace/hcui/item-manager/data-access';
import { takeWhile, distinctUntilChanged } from 'rxjs/operators';
import { DxDataGridComponent } from "devextreme-angular";
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { Origin, ItemManagerObject } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable } from 'rxjs';
import { MockItemData } from '../item-list/mock-data';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})

export class ItemManagerListComponent implements OnInit, OnDestroy, AfterViewInit, ItemManagerChildComponent {
  itemSelected: EventEmitter<any> = new EventEmitter();
  data = MockItemData;
  
  visibleColumns = [
    {name:"itemName", template:"defaultCell"},
    {name:"detailedMaterial", template:"defaultCell"},
    {name:"itemType", template:"defaultCell"},
    {name:"jointType", template:"dropdownCell", source: [{id:0, name:"No Data"}, {id:1, name:"Soldered"}]},
    {name:"size", template:"dropdownCell", source: [{id:0, name:"No Size"}, {id:2, name:"2"}]},
    {name:"manufacturer", template:"defaultCell"},
    {name:"price", template:"precisionTwoCell"},
    {name:"multiplier", template:"precisionThreeCell"},
    {name:"netPrice", template:"precisionTwoCell"},
    {name:"trimbleLabor", template:"precisionThreeCell"},
    {name:"customLabor", template:"precisionThreeCell"},
    // {name:"mcaaLabor", template:"precisionThreeCell"},
    {name:"countLength", template:"dropdownCell", source: [{id:0, name:"Count"}, {id:1, name:"Length"}]},
  ];

  onCellPrepared(e) {
    if(e && e.cellElement && e.column && e.data) {
      e.cellElement.id = `${e.column.dataField}-${e.data.id}`;
    }
  }

  
  alive = true;
  _partList = [];
  collectionView: null;
  region: string;
  _filter: string;
  listId: string;
  activeArea: ActiveArea;
  currentFolderInfo$: Observable<ItemManagerObject>;

  constructor(private itemManagerFacade: ItemManagerFacade, private route: ActivatedRoute, private regionService: MepFeatureApi) {
    
    this.regionService.region$
    .pipe(takeWhile( () => this.alive))
    .subscribe(region => {
    this.region = region;
    });

    let id = this.route.snapshot.paramMap.get('listId');
    this.activeArea = {id: id, isItemList: true, type: AreaType.ItemLists}
    this.itemManagerFacade.setSelectedArea(this.activeArea);

    this.currentFolderInfo$ = this.itemManagerFacade.currentFolderInfo$.pipe(takeWhile( () => this.alive),
      distinctUntilChanged((previous, current) => {
        return previous.parentFolders === current.parentFolders &&
          previous.childFolders === current.childFolders &&
          previous.isItemList === current.isItemList &&
          previous.name === current.name
      })    
    );
  }

  ngOnInit() {
    this.currentFolderInfo$.subscribe((folderInfo) => {
      this.populateNavItems(folderInfo);
    });
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.loadItemList(this.activeArea.id, Origin.ItemManager, this.region);
  }

  // processFilter(filter) {
  //   this._filter = filter;
  //   // QUICK AND DIRTY AND NOT MEANT FOR PRODUCTION

  //   let newMockData = this.mockData.filter(item =>
  //     item.detailedMaterial.includes(filter)
  //   )
  // }

  populateNavItems(breadCrumbData: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(breadCrumbData.isItemList ? breadCrumbData.name : "");
    for (let i = breadCrumbData.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: breadCrumbData.parentFolders[i].name,
        path:
          i == breadCrumbData.parentFolders.length - 1  
            ? '/itemmanager/' 
            : '/itemmanager/' + breadCrumbData.parentFolders[i].id // Path to root uses base path instead of id path
      });
    }

    let child = breadCrumbData.childFolders.find(x => x.id === this.activeArea.id);
    if (child) {
      crumbs.push({ name: child.name, path: '' });
    }
  
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  addItem() {
    throw new Error("Method not implemented.");
  }

  editItem() {
    throw new Error("Method not implemented.");
  }

  deleteItem() {
    throw new Error("Method not implemented.");
  }

  clearSelectedItem() {
    throw new Error("Method not implemented.");
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
