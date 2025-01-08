import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, ParallelCablesSettings, ParallelCablesSettingsOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { TranslocoDirective } from '@ngneat/transloco';

defineCustomElements();

@Component({
  selector: 'mep-cable-parallel-cables-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-parallel-cables.ui.html',
  styleUrls: ['./cable-parallel-cables.ui.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableParallelCablesUi {

  parallelCables$: Observable<ParallelCablesSettings | undefined>;
  parallelCablesOptions$: Observable<ParallelCablesSettingsOptions | undefined>;
  isParallelCableValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.parallelCables$ = cableFacade.parallelCables$;
    this.parallelCablesOptions$ = cableFacade.fetchedParallelCablesSettingsOptions$;
    this.isParallelCableValid = true;
  }

  private checkParallelCableValid(noParaCable: number, opts: NumberOptions) : boolean {
    this.isParallelCableValid = Number.isInteger(noParaCable) && isNumberValid(noParaCable, opts);
    return this.isParallelCableValid;
  }

  checkParallelCableValidStr(noParaCable: string, opts: NumberOptions) : boolean {
    return this.checkParallelCableValid(Number(noParaCable), opts);
  }

  onAddParallelCable(noParaCable: number, opts: NumberOptions): void {
    if(this.checkParallelCableValid(noParaCable + 1, opts)){
      this.cableFacade.updateParallelCable(noParaCable + 1);
    }
    this.isParallelCableValid = true;
  }

  onRemoveParallelCable(noParaCable: number, opts: NumberOptions): void {
    if(this.checkParallelCableValid(noParaCable - 1, opts)){
      this.cableFacade.updateParallelCable(noParaCable - 1);
    }
    this.isParallelCableValid = true;
  }

  onNoParallelCableEditing(noParaCables: number | null, opts: NumberOptions): void {
 
    const isNoParaCablesValid = (noParaCables !== null) && this.checkParallelCableValid(noParaCables, opts);
 
    this.cableFacade.updateApplyEnable(isNoParaCablesValid);
  }

  onNoParallelCableEditComplete(noParaCables: number | null, opts: NumberOptions): void {
 
    const isNoParaCablesValid = (noParaCables !== null) && this.checkParallelCableValid(noParaCables, opts);
 
    if(isNoParaCablesValid){
      this.cableFacade.updateParallelCable(noParaCables);
    }
  
    this.cableFacade.updateApplyEnable(isNoParaCablesValid);
  }

  validating(noParaCables: number | null, opts: NumberOptions, noParaCablesModel: NgModel): boolean {

    const isNoParaCablesValid = (noParaCables !== null) && this.checkParallelCableValid(noParaCables, opts);

    if (!isNoParaCablesValid) {
      this.setErrors(noParaCables, noParaCablesModel);
    }

    return true;
  }

  private setErrors(noParaCables: number | null, noParaCablesModel: NgModel): void {

    const updatedErrors: ValidationErrors = { ...(noParaCablesModel.control.errors || {}) };
    
    // Mark the input control as not valid:
    updatedErrors['notValid'] = true;

    // Check that a number has been entered:
    if (noParaCables === null) {
      updatedErrors['required'] = true;
    }
    // Check that the number is an integer:
    else if (!Number.isInteger(noParaCables)) {
      updatedErrors['notInteger'] = true;
    }

    noParaCablesModel.control.setErrors(updatedErrors);
  }

  isNoInParallelValid(): boolean {
    return true;
  }

  onUpdateIsSpacedMoreThanTwo(isSpacedMoreThanTwo: boolean): void { this.cableFacade.updateSpacedMoreThanTwo(isSpacedMoreThanTwo) }
}
