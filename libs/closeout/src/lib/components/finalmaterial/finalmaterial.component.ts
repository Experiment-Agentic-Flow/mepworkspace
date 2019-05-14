import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MaterialPricingModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finalmaterial',
  templateUrl: './finalmaterial.component.html',
  styleUrls: ['./finalmaterial.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialComponent implements OnInit {
  @Input() materialPricingModel: MaterialPricingModel;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();
   
  constructor() { }

  ngOnInit() {
  }

  onMaterialChanged(e) {
    this.materialChanged.emit(e);
  }

}
