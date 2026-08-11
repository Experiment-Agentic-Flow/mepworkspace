import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { RentalEquipmentPricingModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-finalrentalequipment',
  templateUrl: './finalrentalequipment.component.html',
  styleUrls: ['./finalrentalequipment.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinalrentalequipmentComponent implements OnInit {
  @Input() rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;
  @Output() rentalEquipmentChanged: EventEmitter<RentalEquipmentPricingModel> = new EventEmitter();

  constructor(private closeoutFacade: CloseoutFacade) {}

  ngOnInit() {}
  onDataChange(e) {
    this.rentalEquipmentChanged.emit(this.rentalEquipmentPricingModel);
  }

  onViewRentalEquipment() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'equipment', subSection: null });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
