import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal } from '@angular/core';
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
export class CableParallelCablesUi implements OnInit {
  static validationGroup = 'ParallelCables';

  readonly noParallelCablesInputName: string = 'noParallelCables';

  parallelCables$: Observable<ParallelCablesSettings | undefined>;
  parallelCablesOptions$: Observable<ParallelCablesSettingsOptions | undefined>;
  isParallelCableValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.parallelCables$ = cableFacade.parallelCables$;
    this.parallelCablesOptions$ = cableFacade.fetchedParallelCablesSettingsOptions$;
    this.isParallelCableValid = true;
  }

  ngOnInit() {
      const noParallelCablesWithOptions = this.cableFacade.noInParallelWithOptionsSignal();

      if(noParallelCablesWithOptions.options){

        const isValid = this.checkParallelCableValid(noParallelCablesWithOptions.value, noParallelCablesWithOptions.options);
 
        this.cableFacade.updateGroupingValidationErrors(
          isValid,
          CableParallelCablesUi.validationGroup,
          this.noParallelCablesInputName
        );
      }
  }

  validateNoOfParallelCablesModel = validateNumberModel;

  checkParallelCableValid(noParaCable: number | null, opts: NumberOptions): boolean {
    this.isParallelCableValid = Number.isInteger(noParaCable) && isNumberValid(noParaCable, opts);
    return this.isParallelCableValid;
  }

  onAddParallelCable(model: NgModel, opts: NumberOptions): void {
    if (this.checkParallelCableValid(model.value + 1, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableParallelCablesUi.validationGroup,
        model.name
      );
  
      this.cableFacade.updateParallelCable(model.value + 1);
    }
    this.isParallelCableValid = true;
  }

  onRemoveParallelCable(model: NgModel, opts: NumberOptions): void {
    if (this.checkParallelCableValid(model.value - 1, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableParallelCablesUi.validationGroup,
        model.name
      );
  
      this.cableFacade.updateParallelCable(model.value - 1);
    }
    this.isParallelCableValid = true;
  }

  updateNoParallelCables(model: NgModel, change: number, opts: NumberOptions): void {

    const updatedValue = model.value + change;
    
    if (this.checkParallelCableValid(updatedValue, opts)) {

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableParallelCablesUi.validationGroup,
        model.name
      );

      this.cableFacade.updateParallelCable(updatedValue);
    }
    
    this.isParallelCableValid = true;
  }
  
  onAddNoParallelCables(model: NgModel, opts: NumberOptions): void {
    this.updateNoParallelCables(model, 1, opts);
  }
  
  onRemoveNoParallelCables(model: NgModel, opts: NumberOptions): void {
    this.updateNoParallelCables(model, -1, opts);
  }

  onNoParallelCableEditing(model: NgModel, opts: NumberOptions): void {
 
    const isValid = this.checkParallelCableValid(model.value, opts);

    console.log("%c:model.value: %s", "background:rgb(235, 248, 248); color: green;", model.value);
    console.log("%c:isValid: %s", "background:rgb(235, 248, 248); color: green;", isValid);
    console.log("%c:opts:", "background:rgb(235, 248, 248); color: green;");
    console.log(opts);

 
    this.cableFacade.updateGroupingValidationErrors(
      isValid,
      CableParallelCablesUi.validationGroup,
      model.name
    );
  }

  onNoParallelCableEditComplete(noParallelCables: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkParallelCableValid(noParallelCables, opts);
 
    if ((noParallelCables !== null) && isValid) {
      this.cableFacade.updateParallelCable(noParallelCables);
    }
  }

  onUpdateIsSpacedMoreThanTwo(isSpacedMoreThanTwo: boolean): void {
    this.cableFacade.updateSpacedMoreThanTwo(isSpacedMoreThanTwo);
  }
}
