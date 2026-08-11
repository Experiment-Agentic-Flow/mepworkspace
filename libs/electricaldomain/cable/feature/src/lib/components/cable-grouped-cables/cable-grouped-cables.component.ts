import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { Observable } from 'rxjs';
import { TranslocoDirective } from '@jsverse/transloco';

import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { BooleanOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid, validateNumberModel } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

@Component({
  selector: 'mep-cable-grouped-cables',
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './cable-grouped-cables.component.html',
  styleUrls: ['./cable-grouped-cables.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableGroupedCablesComponent implements OnInit {
  static validationGroup = 'GroupedCables';

  readonly noGroupedCablesInputName: string = 'noGrpdCables';

  groupedNoInGroup$: Observable<number | undefined>;
  groupedNoInGroupOpts$: Observable<NumberOptions | undefined>;
  groupedIsSimulataneousOverload$: Observable<boolean | undefined>;
  groupedIsSimulataneousOverloadOpts$: Observable<BooleanOptions | undefined>;
  isGrpdCablesValid: boolean;
  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private cableFacade: CableFacade,
    private applyService: ApplyStateService
  ) {
    this.groupedNoInGroup$ = cableFacade.groupedNoInGroup$;
    this.groupedNoInGroupOpts$ = cableFacade.groupedNoInGroupOpts$;
    this.groupedIsSimulataneousOverload$ = cableFacade.groupedIsLiableToSimLoad$;
    this.groupedIsSimulataneousOverloadOpts$ = cableFacade.groupedIsLiableToSimLoadOpts$;
    this.isGrpdCablesValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  ngOnInit() {
    const noInGroupWithOptions = this.cableFacade.noInGroupWithOptionsSignal();

    if (noInGroupWithOptions.options) {
      const isValid = this.checkNoInGroupValid(noInGroupWithOptions.value, noInGroupWithOptions.options);

      this.cableFacade.updateGroupingValidationErrors(
        isValid,
        CableGroupedCablesComponent.validationGroup,
        this.noGroupedCablesInputName
      );
    }
  }

  validateNoOfGroupedCablesModel = validateNumberModel;

  checkNoInGroupValid(noInGroup: number | null, opts: NumberOptions): boolean {
    this.isGrpdCablesValid = Number.isInteger(noInGroup) && isNumberValid(noInGroup, opts);
    return this.isGrpdCablesValid;
  }

  updateNoInGroup(model: NgModel, change: number, opts: NumberOptions): void {
    const updatedValue = model.value + change;

    if (this.checkNoInGroupValid(updatedValue, opts)) {
      this.cableFacade.updateGroupingValidationErrors(true, CableGroupedCablesComponent.validationGroup, model.name);

      this.cableFacade.updateNoInGroup(updatedValue);
    }

    this.isGrpdCablesValid = true;
  }

  onAddGrpdCable(model: NgModel, opts: NumberOptions): void {
    this.updateNoInGroup(model, 1, opts);
  }

  onRemoveGrpdCable(model: NgModel, opts: NumberOptions): void {
    this.updateNoInGroup(model, -1, opts);
  }

  onNoGrpdCablesEditing(model: NgModel, opts: NumberOptions): void {
    const isNoGrpdCablesValid = this.checkNoInGroupValid(model.value, opts);

    this.cableFacade.updateGroupingValidationErrors(
      isNoGrpdCablesValid,
      CableGroupedCablesComponent.validationGroup,
      model.name
    );
  }

  onNoGrpdCablesEditComplete(noInGroup: number | null, opts: NumberOptions): void {
    const isNoGrpdCablesValid = this.checkNoInGroupValid(noInGroup, opts);

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    if (noInGroup !== null && isNoGrpdCablesValid) {
      this.cableFacade.updateNoInGroup(noInGroup);
    }
  }

  onUpdateIsSimultaneousOverload(isChecked: boolean): void {
    this.cableFacade.updateIsSimLoad(isChecked);
  }
}
