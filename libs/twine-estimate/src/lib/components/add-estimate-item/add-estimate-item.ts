import { Subject } from "rxjs";
import { WbsDto } from "apps/twineui/src/app/dto/wbs";
import { ItemDto } from "apps/twineui/src/app/dto/item";
import { ElementRef } from "@angular/core";
import { TextInputLogic } from "libs/twine-libraries/src/lib/common/textinput/TextInputLogic";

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
  divElement: ElementRef;
  descriptionLogic: TextInputLogic = new TextInputLogic();
  isRowSelected: boolean = false;

  static fromDto(item: ItemDto): EstimateTakeOffItem {
    let estimateTakeOffItem = new EstimateTakeOffItem();
    estimateTakeOffItem = {
      ...item,
      divElement: undefined,
      descriptionLogic: new TextInputLogic(),
      isRowSelected: false
    };
    return estimateTakeOffItem
  }

}
