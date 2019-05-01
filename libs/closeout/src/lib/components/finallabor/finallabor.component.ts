import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { LaborPricingModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finallabor',
  templateUrl: './finallabor.component.html',
  styleUrls: ['./finallabor.component.scss']
})
export class FinallaborComponent implements OnInit {
  @Input() laborPricingModel: LaborPricingModel;
  @Output() laborChanged: EventEmitter<LaborPricingModel> = new EventEmitter();

  constructor() { }

  ngOnInit() {
 
  }
  
  onLaborChanged(e){
    this.laborChanged.emit(this.laborPricingModel);
  }
}
