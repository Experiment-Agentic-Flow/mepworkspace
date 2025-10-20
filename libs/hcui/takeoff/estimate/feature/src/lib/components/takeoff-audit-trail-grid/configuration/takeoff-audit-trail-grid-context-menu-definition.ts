import { Injectable } from '@angular/core';
import { MepGridContextMenu } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class TakeoffAuditTrailGridContextMenuDefinition {
  constructor(private translocoService: TranslocoService,) {}

  getContextMenuDefinition(): MepGridContextMenu[] {
    return [this.delete()];
  }

  private delete(): MepGridContextMenu {
    return {
      id: 'menuDelete',
      text: this.translocoService.translate('estimateTakeoffFeature.deleteMultipleButtonTooltip'),
      action: 'delete',
      items: [],
    };
  }
}
