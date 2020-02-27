import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { RentalEquipmentPricingModel } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-finalrentalequipment',
  templateUrl: './finalrentalequipment.component.html',
  styleUrls: ['./finalrentalequipment.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalrentalequipmentComponent implements OnInit {
  @Input() rentalEquipmentPricingModel: RentalEquipmentPricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Output() rentalEquipmentChanged: EventEmitter<RentalEquipmentPricingModel> = new EventEmitter();

  constructor(private router: Router) { }

  ngOnInit() {
  }
  onDataChange(e) {
    this.rentalEquipmentChanged.emit(this.rentalEquipmentPricingModel);
  }

  onViewRentalEquipment(){
    this.router.navigate(['/closeout'], { queryParams: { startTab: 'equipment' } });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
