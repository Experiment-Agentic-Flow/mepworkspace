import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, input, inject, CUSTOM_ELEMENTS_SCHEMA, effect, signal, computed } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbar } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  AllowanceType,
  CableFacade,
  CableLength,
  CableLengthOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule, DxButtonModule, DxLoadIndicatorModule } from 'devextreme-angular';
import { BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { NumberWithUnitsPipe } from 'libs/electricaldomain/common/pipes/numberWithUnits.pipe';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatChipsModule } from '@angular/material/chips';
import { NumberOptions, isNumberValid } from '@hcworkspace/electricaldomain/common/data-access';

defineCustomElements();

@Component({
  selector: 'custom-design-allowance-editor',
  standalone: true,
  imports: [
    DxPopupModule,
    CommonModule,
    DxButtonModule,
    MatToolbar,
    TranslocoDirective,
    FormsModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    OverrideButtonsComponent,
    NumberWithUnitsPipe,
    DxLoadIndicatorModule,
    MatChipsModule
  ],

  templateUrl: './design-allowance.component.html',
  styleUrls: ['./design-allowance.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CustomDesignAllowanceEditorComponent implements OnInit {
  //Input properties from parent component
  cellInfoIp = input.required<any>();
  selectedCableId = input.required<string>();
  lengthIp = input.required<CableLength>();

  length: CableLength = null;
  opts: CableLengthOptions = null;
 
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private isDesignAllowanceValidSignal = signal(true);
  private shouldOverrideDesignAllowanceSignal = signal(true);
  private calcDesignAllowance: number = 0;

  showPopup = false;
  value: string;

  readonly isSaveDisabledSignal = computed(() => !this.isDesignAllowanceValidSignal());
  readonly cableLengthInputName: string = 'designLength';
  readonly overrideDesignAllowanceInputName: string = 'designAllowance';

  ngOnInit(): void {
    this.showPopup = true;
    this.value = this.cellInfoIp().displayValue;
    this.length = structuredClone(this.lengthIp()); // Create a local deep copy of the input CPC to work with in the editor
    this.shouldOverrideDesignAllowanceSignal.set(this.length.shouldOverrideDesignAllowance);
  }

  // Wait for the optionsEffect to populate the opts before allowing the user to interact with the editor, as the options are needed for validation and display logic
  private readonly optionsEffect = effect(() => {
    let cableId = this.selectedCableId();
    const options = this.bulkEditFacade.rowOptionsSignal()[cableId ?? ''];
    this.opts = options?.options?.cableLength;
  });

  onSave(): void {
    this.showPopup = false;
    this.cellInfoIp().setValue(this.length); // This causes the RowUpdating event to fire in the grid.
    this.cellInfoIp().component?.closeEditCell(); // Manually close the popup after saving
  }


  onCancel(): void {
    this.showPopup = false;
    this.cellInfoIp().component?.cancelEditData(); // Manually cancel the edit and close the popup
  }


  //region Cable Length component

  onOverrideDesignAllowanceEditing(): void {
    this.validateDesignAllowance();
  }

  onOverrideDesignAllowanceEditComplete(): void {

    if ((this.length.overrideDesignAllowance !== null) && this.isDesignAllowanceValidSignal()) {
      this.calculateLengths();
    }
    
  }

  private validateDesignAllowance(): boolean {
    let isValid = true;
    if (this.length.shouldOverrideDesignAllowance && this.length.overrideDesignAllowance !== null) {
     isValid = this.length?.overrideDesignAllowance !== null && isNumberValid(this.length.overrideDesignAllowance, this.opts.overrideDesignAllowance);
     this.isDesignAllowanceValidSignal.set(isValid); 
     return isValid;
    }
    this.isDesignAllowanceValidSignal.set(isValid);
    return isValid;
  }


  updateShouldOverrideDesignAllowance(overrideVal: boolean): void {
    this.length.shouldOverrideDesignAllowance = overrideVal;
    this.shouldOverrideDesignAllowanceSignal.set(overrideVal);
    this.calculateLengths();
  }

  updateOverrideDesignAllowanceType(allowanceType: AllowanceType): void {
    this.length.overrideDesignAllowanceType = allowanceType;
    this.calculateLengths();
  }

  checkIfDesignAllowanceValid(): boolean {    
    return this.isDesignAllowanceValidSignal();
  }

  calculateLengths(): void {
    this.calculateDesignAllowance();
    this.totalLength();
  }

  calculateDesignAllowance(): number {
    if (this.length.shouldOverrideDesignAllowance) {
      this.calcDesignAllowance = this.length.overrideDesignAllowanceType == AllowanceType.Percentage ? (this.length.length * this.length.overrideDesignAllowance) / 100 : this.length.overrideDesignAllowance;
    } else {
      this.calcDesignAllowance = 0;
    }
    return this.calcDesignAllowance;
  }

  totalLength(): number {
    return this.calcDesignAllowance + this.length.length;
  }

  unitsDetermination(allowanceType: AllowanceType): string {
    return allowanceType == AllowanceType.Percentage ? "%" : "m";
  }


  //endregion

  
  }