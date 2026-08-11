import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { MaterialPricingModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-finalmaterial',
  templateUrl: './finalmaterial.component.html',
  styleUrls: ['./finalmaterial.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinalmaterialComponent implements OnInit {
  @Input() materialPricingModel: MaterialPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();

  constructor() {}

  ngOnInit() {}

  onMaterialChanged(e) {
    this.materialChanged.emit(e);
  }
}
