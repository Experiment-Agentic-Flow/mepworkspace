import { WbsItemDto } from "../dto/wbsitem";
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { WbsItem, WbsType } from "./wbs-hierarchy-type-item";


export class BrowserListWbsItem extends WbsItem {
  static defaultTitleSeparator = " - ";

  static compare(wbsItem1: { code: string; name: string }, wbsItem2: { code: string; name: string }): number {
    return FieldUtils.compareCodeAndName(wbsItem1, wbsItem2);
  }

  parent: BrowserListWbsItem;
  children: BrowserListWbsItem[] = [];
  levelNumber: number;
  isExpanded = false;
  unassignedName: string;
  isSelected = false;

  constructor(init?: WbsItem) {
    super(init?.wbsItemDto);
    if (init)
      this.wbsType = init.wbsType ?? new WbsType(); 
  }

  get name(): string { 
    return this.isUnassignedWbsItem ? this.unassignedName : this.wbsItemDto.name;
  }

  get title(): string {
    return WbsItem.getTitle(this.code, this.name, BrowserListWbsItem.defaultTitleSeparator);
   }
}