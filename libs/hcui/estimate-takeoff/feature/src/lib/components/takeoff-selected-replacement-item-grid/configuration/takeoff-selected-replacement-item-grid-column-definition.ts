import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffItemToReplaceGridColumnDefinition } from '../../takeoff-item-to-replace-grid/configuration/takeoff-item-to-replace-grid-column-definition';

@Injectable()
export class TakeoffSelectedReplacementItemGridColumnDefinition extends TakeoffItemToReplaceGridColumnDefinition {
  constructor(translocoService: TranslocoService) {
    super(translocoService);
  }
}
