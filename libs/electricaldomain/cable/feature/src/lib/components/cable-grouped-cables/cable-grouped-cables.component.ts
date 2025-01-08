import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs';

import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { BooleanOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-cable-grouped-cables',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-grouped-cables.component.html',
  styleUrls: ['./cable-grouped-cables.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableGroupedCablesComponent {
  groupedNoInGroup$: Observable<number | undefined>;
  groupedNoInGroupOpts$: Observable<NumberOptions | undefined>;
  groupedIsSimulataneousOverload$: Observable<boolean | undefined>;
  groupedIsSimulataneousOverloadOpts$: Observable<BooleanOptions | undefined>;
  isGrpdCablesValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.groupedNoInGroup$ = cableFacade.groupedNoInGroup$;
    this.groupedNoInGroupOpts$ = cableFacade.groupedNoInGroupOpts$;
    this.groupedIsSimulataneousOverload$ = cableFacade.groupedIsLiableToSimLoad$;
    this.groupedIsSimulataneousOverloadOpts$ = cableFacade.groupedIsLiableToSimLoadOpts$;
    this.isGrpdCablesValid = true;

  }

  onRemoveGrpdCable(noInGroup: number | null, opts: NumberOptions): void {
    if (!noInGroup){
      return;
    }
    var noInGroupInt = parseInt(noInGroup.toString());
    if (this.checkNoInGroupValid(noInGroupInt - 1, opts)) {
      this.cableFacade.updateNoInGroup(noInGroupInt - 1);
    }
    this.isGrpdCablesValid = true; //Set the IsValid property to true to prevent error when the limit is exceeded.
  }

  onAddGrpdCable(noInGroup: number | null, opts: NumberOptions): void {
    if (!noInGroup){
      return;
    }
    var noInGroupInt = parseInt(noInGroup.toString());
    if (this.checkNoInGroupValid(noInGroupInt + 1, opts)) {
      this.cableFacade.updateNoInGroup(noInGroupInt + 1);
    }
    this.isGrpdCablesValid = true; //Set the IsValid property to true to prevent error when the limit is exceeded.
  }

  private checkNoInGroupValid(noInGroup: number, opts: NumberOptions): boolean {
    this.isGrpdCablesValid = Number.isInteger(noInGroup) && isNumberValid(noInGroup, opts);
    return this.isGrpdCablesValid;
  }

  checkNoInGroupValidStr(noInGroup: string, opts: NumberOptions): boolean {
    return this.checkNoInGroupValid(Number(noInGroup), opts);
  }

  onNoGrpdCablesEditing(noInGroup: number | null, opts: NumberOptions): void {
 
    const isNoGrpdCablesValid = (noInGroup !== null) && this.checkNoInGroupValid(noInGroup, opts);
 
    this.cableFacade.updateApplyEnable(isNoGrpdCablesValid);
  }

  onNoGrpdCablesEditComplete(noInGroup: number | null, opts: NumberOptions): void {
 
    const isNoGrpdCablesValid = (noInGroup !== null) && this.checkNoInGroupValid(noInGroup, opts);
 
    if (isNoGrpdCablesValid) {
      this.cableFacade.updateNoInGroup(noInGroup);
    }
  
    this.cableFacade.updateApplyEnable(isNoGrpdCablesValid);
  }

  validating(noInGroup: number | null, opts: NumberOptions, noInGroupModel: NgModel): boolean {

    const isNoGrpdCablesValid = (noInGroup !== null) && this.checkNoInGroupValid(noInGroup, opts);

    if (!isNoGrpdCablesValid) {
      this.setErrors(noInGroup, noInGroupModel);
    }

    return true;
  }

  private setErrors(noInGroup: number | null, noInGroupModel: NgModel): void {

    const updatedErrors: ValidationErrors = { ...(noInGroupModel.control.errors || {}) };
    
    // Mark the input control as not valid:
    updatedErrors['notValid'] = true;

    // Check that a number has been entered:
    if (noInGroup === null) {
      updatedErrors['required'] = true;
    }
    // Check that the number is an integer:
    else if (!Number.isInteger(noInGroup)) {
      updatedErrors['notInteger'] = true;
    }

    noInGroupModel.control.setErrors(updatedErrors);
  }

  onUpdateIsSimultaneousOverload(isChecked: boolean): void {
    this.cableFacade.updateIsSimLoad(isChecked);
  }
}
