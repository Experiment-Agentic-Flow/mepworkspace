import { Injectable, Signal } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';

@Injectable({ providedIn: 'root' })
export class TooltipProvider {
  constructor(private translocoService: TranslocoService) {}

  getAddItemTooltip(isListReadonly: Signal<boolean>): string {
    const key = isListReadonly() ? 'itemReadonlyTooltip' : 'addItem';
    return this.getTooltip(key);
  }

  getCreateItemTooltip(isListReadonly: Signal<boolean>, isNewRowActive: boolean): string {
    const key = isListReadonly() ? 'itemReadonlyTooltip' : isNewRowActive ? 'createItemDisabledTooltip' : 'createItem';
    return this.getTooltip(key);
  }

  getDeleteItemTooltip(isListReadonly: Signal<boolean>, selectedItemId: Signal<any>, isNewRowActive: boolean): string {
    const key = isListReadonly()
      ? 'itemReadonlyTooltip'
      : !selectedItemId() && !isNewRowActive
      ? 'deleteItemTooltipDisabled'
      : 'deleteItemTooltip';
    return this.getTooltip(key);
  }

  getOrderingItemTooltip(): string {
    return this.getTooltip('itemOrderingTooltip');
  }

  private getTooltip(key: string): string {
    return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.${key}`);
  }
}
