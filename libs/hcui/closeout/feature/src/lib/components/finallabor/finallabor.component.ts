import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborPricingModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-finallabor',
  templateUrl: './finallabor.component.html',
  styleUrls: ['./finallabor.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinallaborComponent implements OnInit {
  @Input() laborPricingModel: LaborPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;
  @Output() laborChanged: EventEmitter<LaborPricingModel> = new EventEmitter();

  constructor() {}

  ngOnInit() {}

  onLaborChanged(e) {
    this.laborChanged.emit(e);
  }
}
