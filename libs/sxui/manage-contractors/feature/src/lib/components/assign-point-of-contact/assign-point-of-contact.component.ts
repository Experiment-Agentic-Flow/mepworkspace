import { Component, ViewEncapsulation } from '@angular/core';
import { OnInit } from '@angular/core';
import { ContractorStatusEnum } from '../../../../../model/src/lib/models/contractor-status.enum';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-sxui-assign-point-of-contact',
  templateUrl: './assign-point-of-contact.component.html',
  styleUrls: ['./assign-point-of-contact.component.scss'],
})
export class AssignPointOfContactComponent implements OnInit {
  statusList = ContractorStatusEnum;
  selectedStatus = 'Approved';
  products: any = [{
    ID: 1,
    Name: 'HD Video Player',
    Price: 330,
    Current_Inventory: 225,
    Backorder: 0,
    Manufacturing: 10,
    Category: 'Video Players',
    ImageSrc: '/assets/images/profile.svg',
  }, {
    ID: 2,
    Name: 'SuperHD Player',
    Price: 400,
    Current_Inventory: 150,
    Backorder: 0,
    Manufacturing: 25,
    Category: 'Video Players',
    ImageSrc: '/assets/images/profile.svg',
  }, {
    ID: 3,
    Name: 'SuperPlasma 50',
    Price: 2400,
    Current_Inventory: 0,
    Backorder: 0,
    Manufacturing: 0,
    Category: 'Televisions',
    ImageSrc: '/assets/images/profile.svg',
  }];

  branchesList =
    [
      {
        "id": 1,
        "name": "Branch Name"
      },
      {
        "id": 2,
        "name": "TSC"
      }
    ]
  isBranchDropdownOpened = false;
  dataSource: any

  constructor() {
  };

  ngOnInit() {
  };

}
