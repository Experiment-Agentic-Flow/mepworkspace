import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { RentalEquipmentPricingModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finalrentalequipment',
  templateUrl: './finalrentalequipment.component.html',
  styleUrls: ['./finalrentalequipment.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalrentalequipmentComponent implements OnInit {
  @Input() rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  @Output() rentalEquipmentChanged: EventEmitter<RentalEquipmentPricingModel> = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }
  onDataChange(e) {
    this.rentalEquipmentChanged.emit(this.rentalEquipmentPricingModel);
  }

  onViewRentalEquipment(){
    
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
