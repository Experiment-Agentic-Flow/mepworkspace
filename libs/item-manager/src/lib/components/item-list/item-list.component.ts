import { Component, OnInit, AfterViewInit, EventEmitter, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { ActivatedRoute } from '@angular/router';
import { ActiveArea } from '../../models/active-area';
import * as wjcCore from '@grapecity/wijmo';
import { takeWhile } from 'rxjs/operators';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { Origin, ItemManagerObject } from '../../models/item-manager.model';
import { WjFlexGrid } from '@grapecity/wijmo.angular2.grid';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemManagerListComponent implements OnInit, OnDestroy, AfterViewInit, ItemManagerChildComponent {
  @ViewChild('itemList', { read: ElementRef, static: true }) itemList: WjFlexGrid;
  itemSelected: EventEmitter<any> = new EventEmitter();
  data = [];

  mockData = [
    {
      id: "",
      itemName: "Type to add item...",
      detailedMaterial: "",
      itemType: "",
      jointType: "",
      size: "No Size",
      manufacturer: "",
      price: "",
      multiplier: "",
      netPrice: 0,
      trimbleLabor: "",
      mcaaLabor: "",
      customLabor: "",
      takeoffList: "",
      countLength: "Count"
    },
    {
      id: "1",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "2",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "3",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "4",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "5",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "6",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "7",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "8",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "9",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "10",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Carbon Steel",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "11",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Carbon Steel",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "12",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Carbon Steel",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    },
    {
      id: "14",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: "Soldered",
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: "Count"
    }
  ];
  alive = true;
  _partList = [];
  collectionView: wjcCore.CollectionView;
  region: string;
  _filter: string;
  listId: string;
  activeArea: ActiveArea;

  constructor(private itemManagerFacade: ItemManagerFacade, private route: ActivatedRoute, private regionService: MepFeatureApi) {

    this.collectionView = new wjcCore.CollectionView(this.mockData);
    this.collectionView.newItemCreator = function() {
      return {
        id: "",
        itemName: null,
        detailedMaterial: null,
        itemType: null,
        jointType: null,
        size: "No Size",
        manufacturer: null,
        price: 0,
        multiplier: 1.000,
        netPrice: 0,
        trimbleLabor: 0,
        mcaaLabor: 0,
        customLabor: 0.000,
        takeoffList: null,
        countLength: "Count"
      }
    };

    // Commenting this filtering out instead of deleting in case we need something similar for the end implementation
    // this.itemManagerFacade.selectedItemFilter$.subscribe(filter=>{
    //   this.processFilter(filter);
    // })

    // this.itemManagerFacade.partList$.subscribe(data=>{
    //   this._partList = data;
    //   console.log(this._partList);
    // })
    this.regionService.region$
    .pipe(takeWhile( () => this.alive))
    .subscribe(region => {
    this.region = region;
    });

    let id = this.route.snapshot.paramMap.get('listId');
    this.activeArea = {id: id, isItemList: true, type: AreaType.ItemLists}
    this.itemManagerFacade.setSelectedArea(this.activeArea);
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.loadItemList(this.activeArea.id, Origin.ItemManager, this.region);
  }

  processFilter(filter) {
    this._filter = filter;
    // QUICK AND DIRTY AND NOT MEANT FOR PRODUCTION

    let newMockData = this.mockData.filter(item =>
      item.detailedMaterial.includes(filter)
    )

    this.collectionView = new wjcCore.CollectionView(newMockData);
    // this.collectionView.newItemCreator = function() {
    //   return {
    //     id: "",
    //     itemName: "",
    //     detailedMaterial: "",
    //     itemType: "",
    //     jointType: "",
    //     size: "No Size",
    //     manufacturer: "",
    //     price: 0,
    //     multiplier: 1.000,
    //     netPrice: 0,
    //     trimbleLabor: 0,
    //     mcaaLabor: 0,
    //     customLabor: 0.000,
    //     takeoffList: "",
    //     countLength: "Count"
    //   }
    // };
    // this.collectionView.addNew();

  }

  ngOnInit() {
  }

  populateNavItems(itemManagerObject: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(itemManagerObject.isItemList ? itemManagerObject.name : "");
    for (let i = itemManagerObject.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: itemManagerObject.parentFolders[i].name,
        path:
          i == itemManagerObject.parentFolders.length - 1  
            ? '/itemmanager/' 
            : '/itemmanager/' + itemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      });
    }
    
    let child = itemManagerObject.childFolders.find(x => x.id === this.activeArea.id);
    if (child) {
      crumbs.push({ name: child.name, path: '' });
    }

    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }



  addItem() {

  }

  editItem() {

  }

  deleteItem() {

  }

  clearSelectedItem() {

  }

  ngOnDestroy() {
    this.alive = false;
  }

}
