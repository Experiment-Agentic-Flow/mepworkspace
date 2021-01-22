import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { sizeType } from '../../models/size-type';

@Component({
  selector: 'mep-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.scss']
})
export class ItemDetailsComponent implements OnInit {
  @Input() industry: DiscriminatorIndustry;
  @Input() isSwissRegion: boolean;
  @Input() isEUContent: boolean;
  @Input() materialsList: string[];
  @Input() itemTypesList: string[];
  @Input() manufacturersList: string[];
  @Input() form: FormGroup;
  @Input() showFieldAsDropdown = true;
  isElectricalIndustry = false;

  constructor() {}

  ngOnInit() {
    this.isElectricalIndustry = this.industry === 'Electrical';
  }

  resetSize(sizeId: sizeType) {
    this.form.controls[sizeId].reset();
    this.setSizeFieldsDisabled();
  }

  setSizeFieldsDisabled() {
    const sizeOneControl = this.form.controls['sizeOne'];
    const sizeTwoControl = this.form.controls['sizeTwo'];
    const sizeThreeControl = this.form.controls['sizeThree'];

    if (!sizeOneControl?.value) {
      sizeTwoControl?.disable();
    } else {
      sizeTwoControl?.enable();
    }
    if (!sizeTwoControl?.value || !sizeOneControl?.value) {
      sizeThreeControl?.disable();
    } else {
      sizeThreeControl?.enable();
    }
  }

  resetInput(formControlName: string) {
    this.form.controls[formControlName].reset();
  }
}
