import { Injectable, Signal, computed } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class TooltipProviderService {
  constructor(private translocoService: TranslocoService) {}

  getAddItemTooltip(isListReadonly: boolean): Signal<string> {
    const key = isListReadonly ? 'itemReadonlyTooltip' : 'addItem';

    return this.getTooltip(key);
  }

  getCreateItemTooltip(isListReadonly: boolean, isNewRowActive: boolean): Signal<string> {
    const key = isListReadonly ? 'itemReadonlyTooltip' : isNewRowActive ? 'createItemDisabledTooltip' : 'createItem';

    return this.getTooltip(key);
  }

  getDeleteItemTooltip(isListReadonly: boolean, selectedItemId: boolean, isNewRowActive: boolean): Signal<string> {
    const key = isListReadonly
      ? 'itemReadonlyTooltip'
      : !selectedItemId && !isNewRowActive
      ? 'deleteItemTooltipDisabled'
      : 'deleteItemTooltip';

    return this.getTooltip(key);
  }

  private getTooltip(key: string): Signal<string> {
    return computed(() => this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.${key}`));
  }
}
