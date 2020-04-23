import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import * as wjcCore from '@grapecity/wijmo';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemManagerListComponent implements OnInit, AfterViewInit, ItemManagerChildComponent {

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
      id: "11",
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
      id: "12",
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
      id: "13",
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
      id: "14",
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
    }
  ];


  collectionView: wjcCore.CollectionView;

  constructor(private itemManagerFacade: ItemManagerFacade) {

    itemManagerFacade.setSelectedArea(ActiveArea.ItemLists);
    this.collectionView = new wjcCore.CollectionView(this.mockData);
    this.collectionView.newItemCreator = function() {
      return {
        id: "",
        itemName: "",
        detailedMaterial: "",
        itemType: "",
        jointType: "",
        size: "No Size",
        manufacturer: "",
        price: 0,
        multiplier: 1.000,
        netPrice: 0,
        trimbleLabor: 0,
        mcaaLabor: 0,
        customLabor: 0.000,
        takeoffList: "",
        countLength: "Count"
      }
    };
  }



  editItem() {
    throw new Error("Method not implemented.");
  }
  addItem(itemType: any) {
    throw new Error("Method not implemented.");
  }
  deleteItem() {
    throw new Error("Method not implemented.");
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.ItemLists);
  }
  ngOnInit() {
  }
}
