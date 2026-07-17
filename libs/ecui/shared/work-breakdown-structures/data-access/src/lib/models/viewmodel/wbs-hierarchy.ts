// These are the cost library wbs view model classes

import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { WbsItemDto } from '../dto/wbsitem';
import { WbsTypeClients, WbsTypeDto } from '../dto/wbstype';
import { WbsHierarchyDto } from '../dto/wbshierarchy';

export class WbsType {
  public wbsTypeDto: WbsTypeDto;
  parentWbsType?: WbsType;
  private _wbsHierarchy: WbsHierarchy;
  wbsHierarchyId: string;
  wbsItems: WbsItem[];

  get wbsHierarchy(): WbsHierarchy {
    return this._wbsHierarchy;
  }
  set wbsHierarchy(value: WbsHierarchy) {
    this._wbsHierarchy = value;
    this.wbsTypeDto.rootWorkBreakDownTypeId = this._wbsHierarchy.id;
  }

  get id(): string {
    return this.wbsTypeDto.id;
  }
  set id(value: string) {
    this.wbsTypeDto.id = value;
  }

  get code(): string {
    return this.wbsTypeDto.code;
  }
  set code(value: string) {
    this.wbsTypeDto.code = value;
  }

  get name(): string {
    return this.wbsTypeDto.name;
  }
  set name(value: string) {
    this.wbsTypeDto.name = value;
  }

  get order(): number {
    return this.wbsTypeDto.order;
  }
  set order(value: number) {
    this.wbsTypeDto.order = value;
  }

  get lastModifiedById(): string {
    return this.wbsTypeDto.lastModifiedById;
  }
  set lastModifiedById(value: string) {
    this.wbsTypeDto.lastModifiedById = value;
  }

  get lastModifiedBy(): string {
    return this.wbsTypeDto.lastModifiedBy;
  }
  set lastModifiedBy(value: string) {
    this.wbsTypeDto.lastModifiedBy = value;
  }

  get lastModified(): Date {
    return this.wbsTypeDto.lastModified;
  }
  set lastModified(value: Date) {
    this.wbsTypeDto.lastModified = value;
  }

  get createdById(): string {
    return this.wbsTypeDto.createdById;
  }
  set createdById(value: string) {
    this.wbsTypeDto.createdById = value;
  }

  get createdBy(): string {
    return this.wbsTypeDto.createdBy;
  }
  set createdBy(value: string) {
    this.wbsTypeDto.createdBy = value;
  }

  get created(): Date {
    return this.wbsTypeDto.created;
  }
  set created(value: Date) {
    this.wbsTypeDto.created = value;
  }

  get isJobCostCategory(): boolean {
    return this.wbsTypeDto.isJobCostCategory;
  }
  set isJobCostCategory(value: boolean) {
    this.wbsTypeDto.isJobCostCategory = value;
  }

  get isOnline(): boolean {
    return this.wbsTypeDto.isOnline;
  }
  set isOnline(value: boolean) {
    this.wbsTypeDto.isOnline = value;
  }

  get isDefault(): boolean {
    return this.wbsTypeDto.isDefault;
  }
  set isDefault(value: boolean) {
    this.wbsTypeDto.isDefault = value;
  }

  get wbsTypeClient(): WbsTypeClients {
    return this.wbsTypeDto.wbsTypeClient;
  }
  set wbsTypeClient(value: WbsTypeClients) {
    this.wbsTypeDto.wbsTypeClient = value;
  }

  get clientId(): string {
    return this.wbsTypeDto.clientId ?? '';
  }
  set clientId(value: string) {
    this.wbsTypeDto.clientId = value;
  }

  get parentWbsTypeId(): string {
    return this.wbsTypeDto.parentWorkBreakDownTypeId;
  }
  set parentWbsTypeId(value: string) {
    this.wbsTypeDto.parentWorkBreakDownTypeId = value;
  }

  get rootWorkBreakDownTypeId(): string {
    return this.wbsTypeDto.rootWorkBreakDownTypeId;
  }
  set rootWorkBreakDownTypeId(value: string) {
    this.wbsTypeDto.rootWorkBreakDownTypeId = value;
  }

  constructor(wbsTypeDto?: WbsTypeDto) {
    this.wbsItems = [];

    if (wbsTypeDto) {
      this.wbsTypeDto = wbsTypeDto;
    } else {
      this.wbsTypeDto = new WbsTypeDto();
    }
  }
}

export class WbsItem {
  static defaultTitleSeparator = ' ';

  private _parentWbsItem?: WbsItem;
  private _wbsType: WbsType;
  public wbsItemDto: WbsItemDto;
  public unassignedName = '';

  constructor(wbsItemDto?: WbsItemDto) {
    if (wbsItemDto) {
      this.wbsItemDto = wbsItemDto;
    } else {
      this.wbsItemDto = new WbsItemDto();
    }
  }

  get parentWbsItem() {
    return this._parentWbsItem;
  }
  set parentWbsItem(value: WbsItem) {
    this._parentWbsItem = value;
    this.wbsItemDto.parentWorkBreakDownId = this._parentWbsItem?.id;
  }

  get wbsType() {
    return this._wbsType;
  }
  set wbsType(value: WbsType) {
    this._wbsType = value;
    this.wbsItemDto.workBreakDownTypeId = this._wbsType.id;
    this.wbsItemDto.rootWorkBreakDownTypeId = this._wbsType.rootWorkBreakDownTypeId;
  }

  get parentWbsItemId(): string {
    return this.wbsItemDto.parentWorkBreakDownId;
  }
  get wbsTypeId(): string {
    return this.wbsItemDto.workBreakDownTypeId;
  }

  get isUnassignedWbsItem(): boolean {
    return !this.wbsItemDto.code && !this.wbsItemDto.name;
  }

  get id(): string {
    return this.wbsItemDto.id;
  }
  set id(value: string) {
    this.wbsItemDto.id = value;
  }

  get libraryId(): string {
    return this.wbsItemDto.libraryId;
  }
  set libraryId(value: string) {
    this.wbsItemDto.libraryId = value;
  }

  get code(): string {
    return this.wbsItemDto.code;
  }
  set code(value: string) {
    this.wbsItemDto.code = value;
  }

  get name(): string {
    return this.isUnassigedWbsItem ? this.unassignedName : this.wbsItemDto.name;
  }
  set name(value: string) {
    this.wbsItemDto.name = value;
  }

  get keyQuantityType(): string {
    return this.wbsItemDto.keyQuantityType;
  }
  set keyQuantityType(value: string) {
    this.wbsItemDto.keyQuantityType = value;
  }

  get unit(): string {
    return this.wbsItemDto.unit;
  }
  set unit(value: string) {
    this.wbsItemDto.unit = value;
  }

  get lastModifiedBy(): string {
    return this.wbsItemDto.lastModifiedBy;
  }
  set lastModifiedBy(value: string) {
    this.wbsItemDto.lastModifiedBy = value;
  }

  get lastModified(): Date {
    return this.wbsItemDto.lastModified;
  }
  set lastModified(value: Date) {
    this.wbsItemDto.lastModified = value;
  }

  get isUnassigedWbsItem(): boolean {
    return !this.wbsItemDto.code && !this.wbsItemDto.name;
  }

  get rootWorkBreakDownTypeId(): string {
    return this.wbsItemDto.rootWorkBreakDownTypeId;
  }
  set rootWorkBreakDownTypeId(value: string) {
    this.wbsItemDto.rootWorkBreakDownTypeId = value;
  }

  get title(): string {
    return WbsItem.getTitle(this.code, this.name, WbsItem.defaultTitleSeparator);
  }

  static getTitle(code: string, name: string, separator = ' '): string {
    let title = '';

    code = code ?? '';
    name = name ?? '';
    separator = separator ? separator : WbsItem.defaultTitleSeparator;

    if (code && name) {
      title = code + separator + name;
    } else if (code) {
      title = code;
    } else if (name) {
      title = name;
    }

    return title;
  }

  static toDto(wbsItem: WbsItem): WbsItemDto {
    const wbsItemDto = new WbsItemDto();
    wbsItemDto.id = wbsItem.id;
    wbsItemDto.code = wbsItem.code;
    wbsItemDto.name = wbsItem.name;
    wbsItemDto.keyQuantityType = wbsItem.keyQuantityType;
    wbsItemDto.unit = wbsItem.unit;
    wbsItemDto.parentWorkBreakDownId = wbsItem.parentWbsItemId;
    wbsItemDto.workBreakDownTypeId = wbsItem.wbsTypeId;
    wbsItemDto.rootWorkBreakDownTypeId = wbsItem.wbsType.wbsHierarchy.id; // don't call this routine if your data is not set up correctly!
    return wbsItemDto;
  }

  static buildHierarchy(wbsTypes: WbsType[], wbsItems: WbsItem[]) {
    const mapWbsItems: { [id: string]: WbsItem } = {};
    const mapWbsTypes: { [id: string]: WbsType } = {};

    wbsItems.forEach((w) => {
      mapWbsItems[w.id] = w;
    });

    wbsTypes.forEach((wt) => {
      mapWbsTypes[wt.id] = wt;
    });

    wbsItems.forEach((wbsItem) => {
      if (wbsItem.wbsItemDto.parentWorkBreakDownId) {
        wbsItem.parentWbsItem = mapWbsItems[wbsItem.wbsItemDto.parentWorkBreakDownId];
      }

      // connect to the wbsType
      if (wbsItem.wbsItemDto.workBreakDownTypeId) {
        const wbsType = mapWbsTypes[wbsItem.wbsItemDto.workBreakDownTypeId];

        if (wbsType) {
          wbsItem.wbsType = wbsType;

          if (!wbsType.wbsItems) {
            wbsType.wbsItems = [];
          }

          wbsType.wbsItems.push(wbsItem);
        }
      }
    });
  }
}

export class WbsHierarchy {
  // there are times where sending a blank/undefined as an id is not ideal, so we have this special id for None,
  // can user for a WbsHierarchy id, a WbsType id, or a WbsIItem id as needed.
  static noneWbsId = '~I-am-the-none-id~';

  public wbsHierarchyTypeDto: WbsTypeDto; // on the service, the hierarchies records are stores as WbsType

  get id(): string {
    return this.wbsHierarchyTypeDto.id;
  }
  set id(value: string) {
    this.wbsHierarchyTypeDto.id = value;
  }

  get code(): string {
    return this.wbsHierarchyTypeDto.code;
  }
  set code(value: string) {
    this.wbsHierarchyTypeDto.code = value;
  }

  get name(): string {
    return this.wbsHierarchyTypeDto.name;
  }
  set name(value: string) {
    this.wbsHierarchyTypeDto.name = value;
  }

  get order(): number {
    return this.wbsHierarchyTypeDto.order;
  }
  set order(value: number) {
    this.wbsHierarchyTypeDto.order = value;
  }

  get lastModifiedById(): string {
    return this.wbsHierarchyTypeDto.lastModifiedById;
  }
  set lastModifiedById(value: string) {
    this.wbsHierarchyTypeDto.lastModifiedById = value;
  }

  get lastModifiedBy(): string {
    return this.wbsHierarchyTypeDto.lastModifiedBy;
  }
  set lastModifiedBy(value: string) {
    this.wbsHierarchyTypeDto.lastModifiedBy = value;
  }

  get lastModified(): Date {
    return this.wbsHierarchyTypeDto.lastModified;
  }
  set lastModified(value: Date) {
    this.wbsHierarchyTypeDto.lastModified = value;
  }

  get createdById(): string {
    return this.wbsHierarchyTypeDto.createdById;
  }
  set createdById(value: string) {
    this.wbsHierarchyTypeDto.createdById = value;
  }

  get createdBy(): string {
    return this.wbsHierarchyTypeDto.createdBy;
  }
  set createdBy(value: string) {
    this.wbsHierarchyTypeDto.createdBy = value;
  }

  get created(): Date {
    return this.wbsHierarchyTypeDto.created;
  }
  set created(value: Date) {
    this.wbsHierarchyTypeDto.created = value;
  }

  get isJobCostCategory(): boolean {
    return this.wbsHierarchyTypeDto.isJobCostCategory;
  }
  set isJobCostCategory(value: boolean) {
    this.wbsHierarchyTypeDto.isJobCostCategory = value;
    this.wbsTypes.forEach((wt) => (wt.isJobCostCategory = value)); // keep everyone in sync
  }

  get isOnline(): boolean {
    return this.wbsHierarchyTypeDto.isOnline;
  }
  set isOnline(value: boolean) {
    this.wbsHierarchyTypeDto.isOnline = value;
    this.wbsTypes.forEach((wt) => (wt.isOnline = value)); // keep everyone in sync
  }

  get isDefault(): boolean {
    return this.wbsHierarchyTypeDto.isDefault;
  }
  set isDefault(value: boolean) {
    this.wbsHierarchyTypeDto.isDefault = value;
    this.wbsTypes.forEach((wt) => (wt.isDefault = value)); // keep everyone in sync
  }

  get wbsTypeClient(): WbsTypeClients {
    return this.wbsHierarchyTypeDto.wbsTypeClient;
  }
  set wbsTypeClient(value: WbsTypeClients) {
    this.wbsHierarchyTypeDto.wbsTypeClient = value;
    this.wbsTypes.forEach((wt) => (wt.wbsTypeClient = value)); // keep everyone in sync
  }

  get clientId(): string {
    return this.wbsHierarchyTypeDto.clientId ?? '';
  }
  set clientId(value: string) {
    this.wbsHierarchyTypeDto.clientId = value;
    this.wbsTypes.forEach((wt) => (wt.clientId = value)); // keep everyone in sync
  }

  get parentWbsTypeId(): string {
    return this.wbsHierarchyTypeDto.parentWorkBreakDownTypeId;
  }
  set parentWbsTypeId(value: string) {
    this.wbsHierarchyTypeDto.parentWorkBreakDownTypeId = value;
  }

  get rootWorkBreakDownTypeId(): string {
    return this.wbsHierarchyTypeDto.rootWorkBreakDownTypeId;
  }
  set rootWorkBreakDownTypeId(value: string) {
    this.wbsHierarchyTypeDto.rootWorkBreakDownTypeId = value;
  }

  constructor(wbsHierarchyTypeDto?: WbsTypeDto) {
    // do this first so we don't have to always check!
    this.wbsTypes = [];

    if (wbsHierarchyTypeDto) {
      this.wbsHierarchyTypeDto = wbsHierarchyTypeDto;
    } else {
      this.wbsHierarchyTypeDto = new WbsTypeDto();
    }

    this.wbsHierarchyTypeDto.isJobCostCategory = false;
  }

  wbsTypes: WbsType[];

  matchesAnyId(id: string) {
    return id === this.id || this.wbsTypes.some((wt) => wt.id === id);
  }

  static ensureWbsTypeOrder(wbsTypes: WbsTypeDto[]): WbsTypeDto[] {
    const wbsTypesCopy = [...wbsTypes];
    const wbsTypesOrdered: WbsTypeDto[] = [];

    // get the heirarchy wbsType
    let wbsType = wbsTypesCopy.find((wt) => WbsTypeDto.isHierarchyWbsType(wt));
    if (!wbsType) {
      return undefined;
    }

    let order = 0;
    wbsType.order = order++;
    wbsTypesOrdered.push(wbsType);
    wbsTypesCopy.remove(wbsType);

    // now go through the child wbsTypes
    while (wbsTypesCopy.length && wbsType) {
      wbsType = wbsTypesCopy.find((wt) => wt.parentWorkBreakDownTypeId === wbsType.id);
      if (!wbsType) {
        return undefined;
      }

      wbsType.order = order++;

      wbsTypesOrdered.push(wbsType);
      wbsTypesCopy.remove(wbsType);
    }

    return wbsTypesOrdered;
  }

  static fromDto(dto: WbsHierarchyDto): WbsHierarchy {
    const wbsHierarchy = new WbsHierarchy();

    wbsHierarchy.id = dto.id;
    wbsHierarchy.isOnline = dto.isOnline;
    wbsHierarchy.code = dto.code;
    wbsHierarchy.name = dto.name;
    wbsHierarchy.order = dto.order;
    wbsHierarchy.wbsTypeClient = dto.wbsTypeClient;
    wbsHierarchy.clientId = dto.clientId;
    wbsHierarchy.isJobCostCategory = dto.isJobCostCategory;
    wbsHierarchy.createdBy = dto.createdBy;
    wbsHierarchy.lastModified = dto.lastModified;
    wbsHierarchy.wbsTypes = [];

    let parentWbsType: WbsType = undefined;
    dto.wbsTypes.forEach((wbsTypeMin) => {
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = wbsTypeMin.id;
      wbsTypeDto.code = wbsTypeMin.code;
      wbsTypeDto.name = wbsTypeMin.name;
      wbsTypeDto.wbsTypeClient = dto.wbsTypeClient;
      wbsTypeDto.clientId = dto.clientId;
      wbsTypeDto.isJobCostCategory = dto.isJobCostCategory;
      wbsTypeDto.createdBy = dto.createdBy;
      wbsTypeDto.lastModified = dto.lastModified;

      const wbsType = new WbsType(wbsTypeDto);
      wbsType.wbsHierarchy = wbsHierarchy;
      wbsType.parentWbsType = parentWbsType;
      wbsHierarchy.wbsTypes.push(wbsType);

      parentWbsType = wbsType;
    });

    return wbsHierarchy;
  }

  static toDto(wbsHierarchy: WbsHierarchy): WbsHierarchyDto {
    const dto = new WbsHierarchyDto();

    dto.id = wbsHierarchy.id;
    dto.isOnline = wbsHierarchy.isOnline;
    dto.code = wbsHierarchy.code;
    dto.name = wbsHierarchy.name;
    dto.order = wbsHierarchy.order;
    dto.wbsTypeClient = wbsHierarchy.wbsTypeClient;
    dto.clientId = wbsHierarchy.clientId;
    dto.isJobCostCategory = wbsHierarchy.isJobCostCategory;
    dto.createdBy = wbsHierarchy.createdBy;
    dto.lastModified = wbsHierarchy.lastModified;

    dto.wbsTypes = wbsHierarchy.wbsTypes.map((wbsType) => {
      return { id: wbsType.id, code: wbsType.code, name: wbsType.name };
    });

    return dto;
  }

  // create WbsHierarchies from wbsTypeDtos
  static getHierarchiesFromWbsTypeDtos(
    systemWbsTypeDtos: WbsTypeDto[],
    justTheseWbsTypeIds?: string[]
  ): WbsHierarchy[] {
    const wbsHierarchies: WbsHierarchy[] = [];
    const set = new Set(systemWbsTypeDtos.map((wt) => wt.rootWorkBreakDownTypeId));
    const uniqueIds = Array.from(set);

    uniqueIds.forEach((id) => {
      let wbsTypeSet = systemWbsTypeDtos.filter((wt) => wt.rootWorkBreakDownTypeId === id);
      wbsTypeSet = WbsHierarchy.ensureWbsTypeOrder(wbsTypeSet);

      if (wbsTypeSet?.length > 1) {
        const wbsTypeHierDto = wbsTypeSet.find((wt) => WbsTypeDto.isHierarchyWbsType(wt));
        if (!justTheseWbsTypeIds || justTheseWbsTypeIds.includes(wbsTypeHierDto.id)) {
          const wbsTypeHier = new WbsType(wbsTypeHierDto);
          const wbsHierarchy = new WbsHierarchy();

          wbsHierarchy.id = wbsTypeHier.id;
          wbsHierarchy.isOnline = wbsTypeHier.isOnline;
          wbsHierarchy.code = wbsTypeHier.code;
          wbsHierarchy.name = wbsTypeHier.name;
          wbsHierarchy.order = wbsTypeHier.order;
          wbsHierarchy.wbsTypeClient = wbsTypeHier.wbsTypeClient;
          wbsHierarchy.clientId = wbsTypeHier.clientId;
          wbsHierarchy.isJobCostCategory = wbsTypeHier.isJobCostCategory;
          wbsHierarchy.createdBy = wbsTypeHier.createdBy;
          wbsHierarchy.lastModified = wbsTypeHier.lastModified;

          // deal with buggy data
          if (wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && !wbsHierarchy.isOnline) {
            wbsHierarchy.isOnline = true;
          }

          const wbsTypes = wbsTypeSet.slice(1).map((dto) => new WbsType(dto));

          wbsHierarchy.setWbsTypes(wbsTypes);
          wbsHierarchies.push(wbsHierarchy);
        }
      }
    });

    return wbsHierarchies;
  }

  setWbsTypes(wbsTypes: WbsType[]) {
    this.wbsTypes = wbsTypes;
    wbsTypes.forEach((wbsType, index) => {
      wbsType.wbsHierarchyId = this.id;
      wbsType.wbsHierarchy = this;
      wbsType.parentWbsType = undefined;
      if (wbsType.parentWbsTypeId) {
        if (index === 0) {
          wbsType.parentWbsTypeId = undefined;
        } else if (index > 0) {
          wbsType.parentWbsType = wbsTypes.find((wt) => wt.id === wbsType.parentWbsTypeId);
        }
      }

      // deal with buggy data
      if (!wbsType.code.includes('#')) {
        wbsType.code = this.code + '#' + (index + 1).toString();
      }

      if (wbsType.wbsTypeClient !== this.wbsTypeClient) {
        wbsType.wbsTypeClient = this.wbsTypeClient;
      }

      if (wbsType.clientId !== this.clientId) {
        wbsType.clientId = this.clientId;
      }

      if (wbsType.isOnline !== this.isOnline) {
        wbsType.isOnline = this.isOnline;
      }

      wbsType.wbsHierarchy = this;
      wbsType.wbsItems = [];
    });
  }

  static createSimpleHierarchy(nameAndCodeAndId: string, count = 1, estimateTypeClientId = ''): WbsHierarchy {
    const hier = new WbsHierarchy();

    hier.id = nameAndCodeAndId;

    hier.code = nameAndCodeAndId;
    hier.name = nameAndCodeAndId;
    hier.order = 0;
    hier.isOnline = true;
    hier.isJobCostCategory = false;
    hier.wbsTypes = [];

    hier.wbsTypeClient = WbsTypeClients.system;
    hier.clientId = '';
    if (estimateTypeClientId) {
      hier.wbsTypeClient = WbsTypeClients.estimate;
      hier.clientId = estimateTypeClientId;
    }

    let wbsTypeParent: WbsType = undefined;
    for (let index = 0; index < count; ++index) {
      let levelNameAndCodeAndId = nameAndCodeAndId + ' Level ' + (index + 1);
      let wbsType = new WbsType();
      wbsType.order = index + 1;
      wbsType.id = 'id_' + levelNameAndCodeAndId;
      wbsType.name = levelNameAndCodeAndId;
      wbsType.code = hier.code + '#' + (index + 1);
      wbsType.isOnline = hier.isOnline;
      wbsType.isJobCostCategory = hier.isJobCostCategory;

      wbsType.rootWorkBreakDownTypeId = hier.id;
      wbsType.wbsTypeClient = WbsTypeClients.system;
      if (estimateTypeClientId) {
        wbsType.wbsTypeClient = WbsTypeClients.estimate;
        wbsType.clientId = estimateTypeClientId;
      }

      if (wbsTypeParent) {
        wbsType.parentWbsType = wbsTypeParent;
        wbsType.parentWbsTypeId = wbsType.parentWbsType.id;
      }

      const wbsItem = new WbsItem();
      wbsItem.id = 'id_wbsItem ' + levelNameAndCodeAndId;
      wbsItem.code = 'code wbsitem ' + levelNameAndCodeAndId;
      wbsItem.name = 'name wbsitem ' + levelNameAndCodeAndId;
      wbsItem.wbsType = wbsType;
      if (wbsTypeParent && wbsTypeParent.wbsItems[0]) {
        wbsItem.parentWbsItem = wbsTypeParent.wbsItems[0];
      }

      wbsType.wbsItems = [wbsItem];

      wbsType.wbsHierarchy = hier;
      hier.wbsTypes.push(wbsType);
      wbsTypeParent = wbsType;
    }

    return hier;
  }
}
