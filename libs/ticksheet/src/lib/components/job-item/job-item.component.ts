import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { PicklistsFacade, NewJobItemViewModel, TicksheetService } from '@hcworkspace/persist';


@Component({
  selector: 'mep-job-item',
  templateUrl: './job-item.component.html',
  styleUrls: ['./job-item.component.scss']
})
export class JobItemComponent implements OnInit {


  allJobItemPicklists$ = this.picklistFacade.allJobItemPicklists$;
  //takeoffPicklistId$ = this.picklistFacade.takeoffPicklistId$;
   
  @Input() isJobItem: boolean;
  @Input() jobItem: NewJobItemViewModel;
  @Output() createItem: EventEmitter<NewJobItemViewModel> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();

  @ViewChild(DxFormComponent) jobItemForm: DxFormComponent;
  constructor(private picklistFacade: PicklistsFacade, private ticksheetService: TicksheetService ) { }

  ngOnInit() {

  }

  onFormSubmit() {
    this.jobItem.shortDescription =  this.jobItem.itemType? 'pipe' : 'other';
    this.createItem.emit(this.jobItem);
    this.jobItemForm.instance.resetValues();
  }

  onCancel() {
    this.cancelItem.emit();
    this.jobItemForm.instance.resetValues();
  }

}
