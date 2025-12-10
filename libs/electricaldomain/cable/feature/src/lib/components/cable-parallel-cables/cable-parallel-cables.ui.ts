import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, Signal } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { CableFacade, ParallelCablesSettings, ParallelCablesSettingsOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { map, Observable } from 'rxjs';

defineCustomElements();

@Component({
    selector: 'mep-cable-parallel-cables-ui',
    imports: [CommonModule, FormsModule, TranslocoDirective],
    templateUrl: './cable-parallel-cables.ui.html',
    styleUrls: ['./cable-parallel-cables.ui.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CableParallelCablesUi implements OnInit {
  static validationGroup = 'ParallelCables';

  readonly noParallelCablesInputName: string = 'noParallelCables';

  parallelCables$: Observable<ParallelCablesSettings | undefined>;
  parallelCablesOptions$: Observable<ParallelCablesSettingsOptions | undefined>;
  isParallelCableValid: boolean;
  isInputEnabledSignal: Signal<boolean>; 

  constructor(private cableFacade: CableFacade, private applyService: ApplyStateService) {
    this.parallelCables$ = cableFacade.parallelCables$.pipe(
      map(parallelCables => {
        // Return a copy to avoid mutating the state directly
        return { ...parallelCables };
      })
    );
    this.parallelCablesOptions$ = cableFacade.fetchedParallelCablesSettingsOptions$;
    this.isParallelCableValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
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

    this.cableFacade.updateGroupingValidationErrors(
      isValid,
      CableParallelCablesUi.validationGroup,
      model.name
    );
  }

  onNoParallelCableEditComplete(noParallelCables: number | null, opts: NumberOptions): void {
 
    const isValid = this.checkParallelCableValid(noParallelCables, opts);
    
    if(this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }
 
    if ((noParallelCables !== null) && isValid) {
      this.cableFacade.updateParallelCable(noParallelCables);
    }
  }

  onUpdateIsSpacedMoreThanTwo(isSpacedMoreThanTwo: boolean): void {
    this.cableFacade.updateSpacedMoreThanTwo(isSpacedMoreThanTwo);
  }
}
