import { Component, OnInit, AfterViewInit, EventEmitter, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { ActivatedRoute } from '@angular/router';
import { ActiveArea } from '@hcworkspace/hcui/item-manager/data-access';
import * as wjcCore from '@grapecity/wijmo';
import { takeWhile, distinctUntilChanged } from 'rxjs/operators';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { Origin, ItemManagerObject } from '@hcworkspace/hcui/item-manager/data-access';
import { WjFlexGrid } from '@grapecity/wijmo.angular2.grid';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})

export class ItemManagerListComponent implements OnInit, OnDestroy, AfterViewInit, ItemManagerChildComponent {
  @ViewChild('itemList', { read: ElementRef, static: true }) itemList: WjFlexGrid;
  itemSelected: EventEmitter<any> = new EventEmitter();
  data = [];
  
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

  mockData = [
    // {
    //   id: "",
    //   itemName: "Type to add item...",
    //   detailedMaterial: "",
    //   itemType: "",
    //   jointType: "",
    //   size: "No Size",
    //   manufacturer: "",
    //   price: "",
    //   multiplier: "",
    //   netPrice: 0,
    //   trimbleLabor: "",
    //   mcaaLabor: "",
    //   customLabor: "",
    //   takeoffList: "",
    //   countLength: 0
    // },
    {
      id: "1",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "2",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "3",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "4",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "5",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "6",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "7",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "8",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "9",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Copper",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "10",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Carbon Steel",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "11",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Carbon Steel",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "12",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Carbon Steel",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC onandonandonandonandonandonandonandonandonandonandon",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "13",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    },
    {
      id: "14",
      itemName: "810 45 Wye CxCxC",
      detailedMaterial: "Cast Iron",
      itemType: "Wye",
      jointType: 1,
      size: 2,
      manufacturer: "Nibco",
      price: 151.80,
      multiplier: 1.000,
      netPrice: 151.80,
      trimbleLabor: 0.638,
      mcaaLabor: 0.851,
      customLabor: 0.000,
      takeoffList: "Assign List v",
      countLength: 0
    }
  ];
  alive = true;
  _partList = [];
  collectionView: wjcCore.CollectionView;
  region: string;
  _filter: string;
  listId: string;
  activeArea: ActiveArea;
  currentFolderInfo$: Observable<ItemManagerObject>;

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
        countLength: 0
      }
    };
    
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

  processFilter(filter) {
    this._filter = filter;
    // QUICK AND DIRTY AND NOT MEANT FOR PRODUCTION

    let newMockData = this.mockData.filter(item =>
      item.detailedMaterial.includes(filter)
    )

    this.collectionView = new wjcCore.CollectionView(newMockData);
  }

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
