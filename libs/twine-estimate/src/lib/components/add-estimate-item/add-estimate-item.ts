import { Subject } from "rxjs";
import { WbsDto } from "apps/twineui/src/app/dto/wbs";
import { ItemDto } from "apps/twineui/src/app/dto/item";
import { ElementRef } from "@angular/core";

export class AddEstimateItem {
  static wbsItem = new Subject<EstimateWbsItem>();
}

export class EstimateWbsItem {
  id: string;
  code: string;
  name: string;
  parentWorkBreakDownId: string;
  workBreakDownTypeId: string;
  isExpanded: boolean = false;
  isSelected: boolean = false;
  levelNo: number;
  children: EstimateWbsItem[] = [];

  static fromDto(wbs: WbsDto): EstimateWbsItem {
    let estimateWbsItem = new EstimateWbsItem();
    estimateWbsItem.id = wbs.id;
    estimateWbsItem.code = wbs.code;
    estimateWbsItem.name = wbs.name;
    estimateWbsItem.parentWorkBreakDownId = wbs.parentWorkBreakDownId;
    estimateWbsItem.workBreakDownTypeId = wbs.workBreakDownTypeId;
    return estimateWbsItem
  }
}

export class EstimateTakeOffItem extends ItemDto {
  divCLItem: ElementRef;
  divTakeOffItem: ElementRef;
  item: ItemDto;

  static fromDto(item: ItemDto): EstimateTakeOffItem {
    let estimateTakeOffItem = new EstimateTakeOffItem();
    estimateTakeOffItem.item = item;
    estimateTakeOffItem.code = item.code;
    return estimateTakeOffItem
  }
}
