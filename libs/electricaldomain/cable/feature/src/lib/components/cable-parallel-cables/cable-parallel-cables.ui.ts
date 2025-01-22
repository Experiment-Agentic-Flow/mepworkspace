import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@ngneat/transloco';

import { CableFacade, ParallelCablesSettings, ParallelCablesSettingsOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

defineCustomElements();

@Component({
  selector: 'mep-cable-parallel-cables-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-parallel-cables.ui.html',
  styleUrls: ['./cable-parallel-cables.ui.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableParallelCablesUi {
  static validationGroup = 'CableParallelCablesUi';

  parallelCables$: Observable<ParallelCablesSettings | undefined>;
  parallelCablesOptions$: Observable<ParallelCablesSettingsOptions | undefined>;
  isParallelCableValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.parallelCables$ = cableFacade.parallelCables$;
    this.parallelCablesOptions$ = cableFacade.fetchedParallelCablesSettingsOptions$;
    this.isParallelCableValid = true;
  }

  validateNoOfParallelCablesModel = validateNumberModel;

  checkParallelCableValid(noParaCable: number | null, opts: NumberOptions): boolean {
    this.isParallelCableValid = Number.isInteger(noParaCable) && isNumberValid(noParaCable, opts);
    return this.isParallelCableValid;
  }

  onAddParallelCable(noParallelCablesModel: NgModel, opts: NumberOptions): void {
    if (this.checkParallelCableValid(noParallelCablesModel.value + 1, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableParallelCablesUi.validationGroup,
        noParallelCablesModel.name
      );
  
      this.cableFacade.updateParallelCable(noParallelCablesModel.value + 1);
    }
    this.isParallelCableValid = true;
  }

  onRemoveParallelCable(noParallelCablesModel: NgModel, opts: NumberOptions): void {
    if (this.checkParallelCableValid(noParallelCablesModel.value - 1, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableParallelCablesUi.validationGroup,
        noParallelCablesModel.name
      );
  
      this.cableFacade.updateParallelCable(noParallelCablesModel.value - 1);
    }
    this.isParallelCableValid = true;
  }

  onNoParallelCableEditing(noParallelCablesModel: NgModel, opts: NumberOptions): void {
    
    const isNoParaCablesValid = this.checkParallelCableValid(noParallelCablesModel.value, opts);

    this.cableFacade.updateGroupingValidationErrors(
      isNoParaCablesValid,
      CableParallelCablesUi.validationGroup,
      noParallelCablesModel.name
    );
  }

  onNoParallelCableEditComplete(noParaCables: number | null, opts: NumberOptions): void {

    const isNoParaCablesValid = this.checkParallelCableValid(noParaCables, opts);

    if (noParaCables !== null && isNoParaCablesValid) {
      this.cableFacade.updateParallelCable(noParaCables);
    }
  }

  isNoInParallelValid(): boolean {
    return true;
  }

  onUpdateIsSpacedMoreThanTwo(isSpacedMoreThanTwo: boolean): void {
    this.cableFacade.updateSpacedMoreThanTwo(isSpacedMoreThanTwo);
  }
}
