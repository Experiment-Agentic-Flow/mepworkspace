import { Component, OnInit, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';

@Component({
  selector: 'twineworkspace-estimate-cl-item-row',
  templateUrl: './estimate-cl-item-row.component.html',
  styleUrls: ['./estimate-cl-item-row.component.scss'],
  standalone: false
})
export class EstimateClItemRowComponent implements OnInit {
  @Input() isSelected: boolean;
  @Input() showCostTypeIcons: boolean;
  @Input() costTypeCodeToIcons: { [costTypeCode: string] : string; };
  @Input() costTypeIconsInUse: string[];
  @Input() itemCodeWidth: string;
  @Input() itemCodeStyleWidth: number;
  @Output() selectedItem = new EventEmitter<any>();

  @Input('itemOrAssembly') set setData(itemOrAssembly: AddEstimateTakeoffItem) {
    this.itemOrAssembly = itemOrAssembly;
    this.getCostTypeIcons();
  }

  iconNames: string[] = [];
  itemOrAssembly: AddEstimateTakeoffItem;

  @ViewChild('estimateCLItem')
  set setCLItem(value: ElementRef) {
    this.itemOrAssembly.divElement = value;
  }

  constructor() {}

  ngOnInit() {}

  getCostTypeIcons() {
    this.iconNames = [];
    if (this.itemOrAssembly) {
        const codes = CostType.getCostTypeCodesFromCosts(this.itemOrAssembly.costItemsByCode);

        this.costTypeIconsInUse.forEach(iconName => {
            const iconNames = codes.map(code => this.costTypeCodeToIcons[code]);
            if (iconNames.indexOf(iconName) >= 0)
                this.iconNames.push(iconName);
            else
                this.iconNames.push("");
        });
    }
  }
}
