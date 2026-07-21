import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffAssemblyToReplaceGridColumnDefinition } from '../../takeoff-assembly-to-replace-grid/configuration/takeoff-assembly-to-replace-grid-column-definition';

@Injectable()
export class TakeoffSelectedReplacementAssemblyGridColumnDefinition extends TakeoffAssemblyToReplaceGridColumnDefinition {
  constructor(translocoService: TranslocoService) {
    super(translocoService);
  }
}
