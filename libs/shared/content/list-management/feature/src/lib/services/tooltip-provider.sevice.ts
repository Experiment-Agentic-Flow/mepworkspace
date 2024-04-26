import { Injectable, Signal, computed } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

export enum CommandType {
  AddItem,
  CreateItem,
  DeleteItem,
}

export enum TooltipType {
  Active,
  Readonly,
  Disabled,
}

@Injectable({ providedIn: 'root' })
export class TooltipProviderService {
  constructor(private translocoService: TranslocoService) {}

  getTooltip(commandType: CommandType, tooltipType: TooltipType): Signal<string> {
    const key = `${featureScopeName}.${this.getTooltipText(commandType, tooltipType)}`;
    const tooltipText = this.translocoService.translate(key);
    return computed(() => tooltipText);
  }

  getTooltipType(
    commandType: CommandType,
    isListReadonly: boolean,
    isItemSelected: boolean,
    isNewRowActive: boolean
  ): TooltipType {
    switch (commandType) {
      case CommandType.AddItem:
        return isListReadonly ? TooltipType.Readonly : TooltipType.Active;
      case CommandType.CreateItem:
        return isListReadonly ? TooltipType.Readonly : isNewRowActive ? TooltipType.Disabled : TooltipType.Active;
      case CommandType.DeleteItem:
        return isListReadonly
          ? TooltipType.Readonly
          : !isItemSelected && !isNewRowActive
          ? TooltipType.Disabled
          : TooltipType.Active;
    }
  }

  getTooltipText(commandType: CommandType, tooltipType: TooltipType) {
    switch (`${commandType}_${tooltipType}`) {
      case `${CommandType.AddItem}_${TooltipType.Active}`:
        return 'contentListsGrid.toolbar.addItem';
      case `${CommandType.AddItem}_${TooltipType.Readonly}`:
      case `${CommandType.CreateItem}_${TooltipType.Readonly}`:
      case `${CommandType.DeleteItem}_${TooltipType.Readonly}`:
        return 'contentListsGrid.toolbar.itemReadonlyTooltip';
      case `${CommandType.CreateItem}_${TooltipType.Active}`:
        return 'contentListsGrid.toolbar.createItem';
      case `${CommandType.CreateItem}_${TooltipType.Disabled}`:
        return 'contentListsGrid.toolbar.createItemDisabledTooltip';
      case `${CommandType.DeleteItem}_${TooltipType.Active}`:
        return 'contentListsGrid.toolbar.deleteItem';
      case `${CommandType.DeleteItem}_${TooltipType.Disabled}`:
        return 'contentListsGrid.toolbar.deleteItemDisabledTooltip';
    }
  }
}
