import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MaterialPricingModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finalmaterial',
  templateUrl: './finalmaterial.component.html',
  styleUrls: ['./finalmaterial.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialComponent implements OnInit {
  @Input() materialPricingModel: MaterialPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  onMaterialChanged(e) {
    this.materialChanged.emit(e);
  }

}
