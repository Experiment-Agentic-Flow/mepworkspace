import { Component, OnInit, Input, ViewChild, ElementRef, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { BrowserListItem } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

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
  @Input() itemCodeWidth: number;
  @Input() itemCodeStyleWidth: number;
  @Input() disabled = false;
  @Output() itemClicked = new EventEmitter<PointerEvent>();
  @Output() itemDblClicked = new EventEmitter();
  @Output() itemKeyDown = new EventEmitter<KeyboardEvent>();

  @Input('itemOrAssembly') set setData(itemOrAssembly: BrowserListItem) {
    this.itemOrAssembly = itemOrAssembly;
    this.getCostTypeIcons();
  }

  iconNames: string[] = [];
  itemOrAssembly: BrowserListItem;

  @ViewChild('estimateCLItem')
  set setCLItem(value: ElementRef) {
    this.itemOrAssembly.divElement = value;
  }

  constructor() {}

  defaultTabIndex = '0';

  ngOnChanges(changes: SimpleChanges) {
    const changeDisabled = changes[FieldPath.nameof<EstimateClItemRowComponent>("disabled")];
    if (changeDisabled) {
      this.defaultTabIndex = this.disabled ? "-1" : "0"; 
    }
  }

  ngOnInit() {}

  getCostTypeIcons() {
    this.iconNames = [];
    if (this.itemOrAssembly) {
      const codes = CostType.getCostTypeCodesFromCosts(this.itemOrAssembly.costItemsByCode);

      this.costTypeIconsInUse.forEach(iconName => {
        const iconNames = codes.map(code => this.costTypeCodeToIcons[code]);
        if (iconNames.indexOf(iconName) >= 0) {
          this.iconNames.push(iconName);
        } else {
          this.iconNames.push("");
        }
      });
    }
  }

  onClick(event: PointerEvent) {
    if (!this.disabled)
      this.itemClicked.emit(event);
  }

  onDblClick() {
    if (!this.disabled)
      this.itemDblClicked.emit();
  }

  onKeyDown(event: KeyboardEvent) {
    if (!this.disabled)
      this.itemKeyDown.emit(event);
    }

  onKeyPress(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();  
  }
}
