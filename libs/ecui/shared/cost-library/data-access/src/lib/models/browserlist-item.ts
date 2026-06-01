import { ElementRef } from '@angular/core';

import { AssemblyDto } from './assembly';
import { CostDto } from './dto/costlibraries/cost';
import { ItemDto } from './dto/costlibraries/item';

// we only need the minuimum shape of a WbsItem
interface WbsItemBaseDto {
  id: string;
  code: string;
  name: string;
}

// This is an item for the various Cost Library Item/Assembly browsers.
// For example, the center panel of the Add Items To Estimate browser dialog

export class BrowserListItem {
  static wbsItemSeparator = " - ";
  static itemOrAssemblySeparator = " - ";

  constructor() {
  }

  protected dto: ItemDto | AssemblyDto | WbsItemBaseDto = {} as ItemDto;

  isItem: boolean = true;
  isAssembly: boolean = false;
  isWbsItemHeader: boolean = false; // an item or assembly row that has wbs data in it (i.e. group header rows in the item/assembly list)
  costLibraryId = '';

  divElement: ElementRef;
  isRowSelected = false;
  costCenterId = '';

  static createFromWbsItemDto(wbsItemDto: WbsItemBaseDto): BrowserListItem {
    const browserlistItem = new BrowserListItem();

    browserlistItem.dto = wbsItemDto;

    browserlistItem.isItem = false;
    browserlistItem.isAssembly = false;
    browserlistItem.isWbsItemHeader = true;

    return browserlistItem;
  }

  static createFromItemDto(itemDto: ItemDto, costCenterId: string): BrowserListItem {
    const browserlistItem = new BrowserListItem();
    if (itemDto) {
      browserlistItem.dto = itemDto;
    }

    browserlistItem.costCenterId = costCenterId;

    browserlistItem.isItem = true;
    browserlistItem.isAssembly = false;
    browserlistItem.isWbsItemHeader = false;

    return browserlistItem;
  }

  static createFromAssemblyDto(assemblyDto: AssemblyDto, costCenterId: string): BrowserListItem {
    const browserlistItem = new BrowserListItem();
    if (assemblyDto) {
      browserlistItem.dto = assemblyDto;
    }

    browserlistItem.costCenterId = costCenterId;

    browserlistItem.isItem = false;
    browserlistItem.isAssembly = true;
    browserlistItem.isWbsItemHeader = false;

    return browserlistItem;
  }

  get description(): string {
    let description = "";
    if (this.isItem) {
      description = (this.dto as ItemDto).description ?? "";
    } else if (this.isAssembly) {
      description = (this.dto as AssemblyDto).description ?? "";
    } else if (this.isWbsItemHeader) {
      const dto = this.dto as WbsItemBaseDto;

      if (dto.code && dto.name) {
        description = dto.code + BrowserListItem.wbsItemSeparator + dto.name;
      } else if (dto.code) {
        description = dto.code;
      } else if (dto.name) {
        description = dto.name;
      }
    }

    return description;
  }

  set description(value: string) {
    if (this.isItem) {
      (this.dto as ItemDto).description = value;
    } else if (this.isAssembly) {
      (this.dto as AssemblyDto).description = value;
    }
  }

  get unit(): string {
    let value: string;

    if (this.isItem) {
      value = ((this.dto) as ItemDto).takeoffUnit;
    } else if (this.isAssembly) {
      value = ((this.dto) as AssemblyDto).unit;
    } else if (this.isWbsItemHeader) {
      value = "";
    }

    return value ?? "";
  }

  get partNumber(): string {
    let value: string;

    if (this.isItem) {
      value = ((this.dto) as ItemDto).partNumber;
    } else if (this.isAssembly) {
      value = ((this.dto) as AssemblyDto).partNumber;
    }

    return value ?? "";
  }

  get id(): string {
    return this.dto.id ?? "";
  }

  set id(value: string) {
    this.dto.id = value;
  }

  get code(): string {
    let value = "";
    if (this.isItem) {
      value = (this.dto as ItemDto).code;
    } else if (this.isAssembly) {
      value = (this.dto as AssemblyDto).code;
    }

    return value ?? "";
  }

  set code(value: string) {
    if (this.isItem) {
      (this.dto as ItemDto).code = value;
    } else if (this.isAssembly) {
      (this.dto as AssemblyDto).code = value;
    }
  }

  get keyFieldDisplayValue(): string {
    let value = "";
    // if we someday support compound keys, add code here
    value += this.dto.code ?? "";

    return value;
  }

  get descValue(): string {
    let value = "";

    value += this.description;

    return value;
  }

  get title(): string {
    let title = "";
    if (this.code && this.description) {
      title =  this.code + BrowserListItem.itemOrAssemblySeparator + this.description;
    } else if (this.code) {
      title = this.code;
    } else {
      title = this.description;
    }

    return title;
  }

  get workBreakDownIds(): { [wbsTypeCode: string]: string } {
    let value: { [wbsTypeCode: string]: string };

    if (this.isItem) {
      value = (this.dto as ItemDto).workBreakDownIds;
    } else if (this.isAssembly) {
      value = (this.dto as AssemblyDto).workBreakDownIds;
    }

    return value ?? {};
  }

  set workBreakDownIds(value: { [wbsTypeCode: string]: string }) {
    if (this.isItem) {
      (this.dto as ItemDto).workBreakDownIds = value;
    } else if (this.isAssembly) {
      (this.dto as AssemblyDto).workBreakDownIds = value;
    }
  }

  get costItemsByCode(): { [costTypeCode: string]: CostDto } {
    if (this.isItem) {
      return (this.dto as ItemDto).costs ?? {};
    }

    return {};
  }

  set costItemsByCode(value: { [costTypeCode: string]: CostDto }) {
    if (this.isItem) {
      (this.dto as ItemDto).costs = value;
    }
  }
}
