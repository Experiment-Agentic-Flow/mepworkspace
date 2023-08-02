import { Component, EventEmitter, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { CustomerViewModel } from '../../models/customer-view-model';

@Component({
  selector: 'app-customer-select',
  templateUrl: './customer-select.component.html',
  encapsulation: ViewEncapsulation.None
})

export class CustomerSelectComponent implements OnInit {
  @Output() selectEvent: EventEmitter<CustomerViewModel> = new EventEmitter<CustomerViewModel>();

  public companies: CustomerViewModel[];
  public selection: CustomerViewModel = null;
  constructor(
  ){

  }
  public ngOnInit(){
    console.log(this.companies);
  }

  public pick(item: CustomerViewModel){
    this.selection = item;
  }

  public select(){
    this.selectEvent.emit(this.selection);
  }
}
