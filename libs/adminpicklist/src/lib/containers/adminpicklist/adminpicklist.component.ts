import { Component, OnInit } from '@angular/core';
import { PickListViewModel, Part, SystemViewModel } from '../../models/picklist.model';
import { Fitting, FittingDetail } from '@hcworkspace/persist';

@Component({
  selector: 'mep-adminpicklist',
  templateUrl: './adminpicklist.component.html',
  styleUrls: ['./adminpicklist.component.scss']
})
export class AdminpicklistComponent implements OnInit {
  parts: Array<PickListViewModel>;
  partView: Array<Part>;
  popupVisible: boolean;
  //fitting: Fitting;
  fittingDetail1: FittingDetail
  fittingDetail2: FittingDetail
  singlePicklist1: PickListViewModel;
  singlePicklist2: PickListViewModel;
  singlePicklist3: PickListViewModel
  systems: SystemViewModel[];
  singleSystem1: SystemViewModel;
  singleSystem2: SystemViewModel;
  singleSystem3: SystemViewModel;
  picklistVisible: boolean;
  picklistPartVisible: boolean;
 
  constructor() { }

  ngOnInit() {

    //create dummy array of SystemViewModel
    this.createDummySystemData();
  }
 

  private createDummySystemData() {
    this.parts = new Array<PickListViewModel>();
    this.partView = new Array<Part>();
    this.systems = new Array<SystemViewModel>();
    //this.partsForEstimate.push('my first picklist', 'my second picklist');
    //this.fitting = {fittingEntryId: '123',fittingIDNumber: '456',  longDescription: 'copper hammer', imageBase64: null};
    this.fittingDetail1 = {
      manufacturerName: 'test',
      fittingEntryID: 'test',
      fittingUnitsName: 'test',
      installType: 'test',
      longDescription: 'test',
      materialSchedule: 'test',
      shortDescription: 'test',
      materialName: 'test',
      sizesString: null,
      sizes: null,
      product: 'test'
    };
    this.fittingDetail2 = {
      manufacturerName: 'test1',
      fittingEntryID: 'test1',
      fittingUnitsName: 'test1',
      installType: 'test1',
      longDescription: 'test1',
      materialSchedule: 'test1',
      shortDescription: 'test1',
      materialName: 'test1',
      sizesString: null,
      sizes: null,
      product: 'test1'
    };
    const partView1 = {
      id: '123',
      fittingDetail: this.fittingDetail1,
      fittingMetaData: null
    };
    const partView2 = {
      id: '123',
      fittingDetail: this.fittingDetail2,
      fittingMetaData: null
    };
    this.partView.push(partView1);
    this.partView.push(partView2);
    this.singlePicklist1 = {
      id: '123',
      context: 'SEED',
      name: 'my first picklist',
      imageBase64: null,
      estimateId: null,
      parts: this.partView,
      update: true,
      createdDate: null,
      modifiedDate: null,
    };
    this.singlePicklist2 = {
      id: '456',
      context: 'SEED',
      name: 'my second picklist',
      imageBase64: null,
      estimateId: null,
      parts: this.partView,
      update: true,
      createdDate: null,
      modifiedDate: null,
    };
    this.singlePicklist3 = {
      id: '789',
      context: 'SEED',
      name: 'my third picklist',
      imageBase64: null,
      estimateId: null,
      parts: this.partView,
      update: true,
      createdDate: null,
      modifiedDate: null,
    };
    this.parts.push(this.singlePicklist1);
    //color: mint green
    this.singleSystem1 = {
      id: '123', name: 'My First System', color: '#DEF5AA', UOM: 'Imperial (feet, inches)', context: 'SEED',
      estimateId: '123', pickLists: this.parts, createdDate: null
    };
    this.parts.push(this.singlePicklist2);
    //color: blue
    this.singleSystem2 = {
      id: '456', name: 'My Second System', color: '#0000ff', UOM: 'Metric (centimeters, meters)', context: 'SEED',
      estimateId: '456', pickLists: this.parts, createdDate: null
    };
    this.parts.push(this.singlePicklist3);
    //color: red
    this.singleSystem3 = {
      id: '789', name: 'My Thrid System', color: '#ff0000', UOM: 'Metric (centimeters, meters)', context: 'SEED',
      estimateId: '789', pickLists: this.parts, createdDate: null
    };
    this.systems.push(this.singleSystem1);
    this.systems.push(this.singleSystem2);
    this.systems.push(this.singleSystem3);
  }

  onCreateSystem() {
    this.popupVisible = true;
  }

  
}
