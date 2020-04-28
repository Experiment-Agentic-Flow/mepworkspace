import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborPricingModel } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-finallabor',
  templateUrl: './finallabor.component.html',
  styleUrls: ['./finallabor.component.scss']
})
export class FinallaborComponent implements OnInit {
  @Input() laborPricingModel: LaborPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Output() laborChanged: EventEmitter<LaborPricingModel> = new EventEmitter();

  constructor() { }

  ngOnInit() {

  }

  onLaborChanged(e){
    this.laborChanged.emit(e);
  }
}
