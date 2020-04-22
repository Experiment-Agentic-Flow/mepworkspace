import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { ActivatedRoute } from '@angular/router';
import { ActiveArea } from '../../models/active-area';
import * as wjcCore from '@grapecity/wijmo';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemManagerListComponent implements OnInit, AfterViewInit, ItemManagerChildComponent {

  data = [];
  itemSelected: EventEmitter<any> = new EventEmitter();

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

  constructor(private itemManagerFacade: ItemManagerFacade, private route: ActivatedRoute) {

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

  ngAfterViewInit(): void {
    let id = this.route.snapshot.paramMap.get('listId');
    this.itemManagerFacade.setSelectedArea({id: id, isItemList: true, type: AreaType.ItemLists} );
  }

  ngOnInit() {
  }


  addItem() {

  }

  editItem() {

  }

  deleteItem() {

  }

}
