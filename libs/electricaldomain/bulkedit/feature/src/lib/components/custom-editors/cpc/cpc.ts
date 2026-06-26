import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, input, inject, CUSTOM_ELEMENTS_SCHEMA, effect, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbar } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  CableFacade,
  Cpc,
  CpcOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { resolveCpcDisplayText } from '../../bulkedit-cable/cpc/bulkedit-cpc-helper';
import { DxPopupModule, DxButtonModule, DxLoadIndicatorModule } from 'devextreme-angular';
import { BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { NumberWithUnitsPipe } from 'libs/electricaldomain/common/pipes/numberWithUnits.pipe';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { isEqual } from 'lodash';

defineCustomElements();

@Component({
  selector: 'custom-cpc-editor',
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
    DxLoadIndicatorModule
  ],

  templateUrl: './cpc.html',
  styleUrls: ['./cpc.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CustomCpcEditorComponent implements OnInit {
  //Input properties from parent component
  cellInfoIp = input.required<any>();
  selectedCableId = input.required<string>();
  cpcIp = input.required<Cpc>();

  cpc: Cpc = {};
  cpcOpts: CpcOptions = {};
  
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly cableFacade = inject(CableFacade);
  private readonly translocoService = inject(TranslocoService);

  showPopup = false;
  value: string;
  isSepAndIntChecked = signal(false);
  areNoneCheckedVar = signal(false);

  readonly isSaveDisabledSignal = computed(() => this.isSepAndIntChecked() || this.areNoneCheckedVar());

  constructor() {
    this.cpc = { separateConductor: { isUsed: false, isAuto: false, sizeId: -1 }, 
                 integralConductor: { isUsed: false }, 
                 sheathedConductor: { isUsed: false }, 
                 armouredConductor: { isUsed: false }, 
                 metallicConduit: { isUsed: false }, 
                 metallicTrunking: { isUsed: false }, 
                 earthConductor: { isUsed: false } };
    
  }
  ngOnInit(): void {
    this.showPopup = true;
    this.value = this.cellInfoIp().displayValue;
    this.cpc = structuredClone(this.cpcIp()); // Create a local deep copy of the input CPC to work with in the editor
  }

  // Wait for the cpcOptsEffect to populate the cpcOpts before allowing the user to interact with the editor, as the options are needed for validation and display logic
  private readonly cpcOptsEffect = effect(() => {
    let cableId = this.selectedCableId();
    const options = this.bulkEditFacade.rowOptionsSignal()[cableId ?? ''];
    this.cpcOpts = options?.options?.cpc;

  });

  onSave(): void {
    this.showPopup = false;

    // Compute the display text for the updated CPC value so DevExtreme
    // renders the correct text immediately after the editor closes.
    const separateSizeDisplayName = this.resolveSeparateSizeDisplayName();
    const rowData = {
      cpc: this.cpc,
      cpcDisplayName: { separateConductorSizeDisplayName: separateSizeDisplayName },
      calculatedSeparateCpcSizeDisplay: this.cellInfoIp().data?.calculatedSeparateCpcSizeDisplay ?? null,
    };
    const displayText = resolveCpcDisplayText(rowData, this.translocoService);

    this.cellInfoIp().setValue(this.cpc, displayText); // This causes the RowUpdating event to fire in the grid.
    this.cellInfoIp().component?.closeEditCell(); // Manually close the popup after saving
  }

  /**
   * Resolves the display name for the selected separate conductor size
   * from the available CPC options.
   */
  private resolveSeparateSizeDisplayName(): string | null {
    if (!this.cpc.separateConductor?.isUsed || this.cpc.separateConductor?.isAuto) {
      return null;
    }
    const sizeId = this.cpc.separateConductor?.sizeId;
    const opts = this.cpcOpts?.separateConductor?.sizeId?.availableOptions;
    if (sizeId == null || !opts) {
      return null;
    }
    return opts.find(opt => opt.value === sizeId)?.displayValue ?? null;
  }


  onCancel(): void {
    this.showPopup = false;
    this.cellInfoIp().component?.cancelEditData(); // Manually cancel the edit and close the popup
  }

  //#region Common
  private isSepIntError(): boolean {
    const result = this.cableFacade.isSepAndIntChecked(this.cpc, this.cpcOpts);
    this.isSepAndIntChecked.set(result);
    return result;
  }

  private areNoneCheckedError(): boolean {
    const result = this.cableFacade.areNoneChecked(this.cpc, this.cpcOpts);
    this.areNoneCheckedVar.set(result);
    return result;
  }

  private validateCpc(): void {
    this.isSepIntError();
    this.areNoneCheckedError();
  }

  //#endregion

  //#region Separate CPC specific methods
  updateSeparateCpcIsUsed(checked: boolean) {    
    if(this.cpc?.separateConductor == null) {
      return;
    }
    this.cpc.separateConductor.isUsed = checked;
    this.validateCpc();
  }

  onUpdateSeparateCpcIsAuto(isAuto: boolean) {
    if(this.cpc?.separateConductor == null) {
      return;
    }
    this.cpc.separateConductor.isAuto = !isAuto;
  }

  onUpdateSeparateCpcSizeId(event: number) {
    if(this.cpc?.separateConductor == null) {
      return;
    }
    this.cpc.separateConductor.sizeId = event;
  }

  getDisplayedSize(): number {
    if (!this.cpc.separateConductor || !this.cpcOpts.separateConductor) {
      return -1;
    }

    if (this.cpc.separateConductor.isAuto && this.cpcOpts.separateConductor.cpcSizeCalculationResults != null) {
      const sizeOption = this.cpcOpts.separateConductor.sizeId.availableOptions.find((opt) => {
        return parseFloat(opt.displayValue) == this.cpcOpts.separateConductor.cpcSizeCalculationResults.actualSize;
      });

      if (sizeOption != null) {
        return sizeOption.value;
      }
    }
    return this.cpc.separateConductor.sizeId;
  }
  //#endregion

  //#region Integral CPC specific methods
  updateIntegralCpc(isChecked: boolean): void {
    if(this.cpc?.integralConductor == null) {
      return;
    }
    this.cpc.integralConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Sheathed CPC specific methods
  updateSheathedCpc(isChecked: boolean): void {
    if(this.cpc?.sheathedConductor == null) {
      return;
    }
    this.cpc.sheathedConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Armoured CPC specific methods
  updateArmouredCpc(isChecked: boolean): void {
    if(this.cpc?.armouredConductor == null) {
      return;
    }
    this.cpc.armouredConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Metallic Conduit CPC specific methods
  updateMetallicConduitCpc(isChecked: boolean): void {
    if(this.cpc?.metallicConduit == null) {
      return;
    }
    this.cpc.metallicConduit.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Metallic Trunking CPC specific methods
  updateMetallicTrunkingCpc(isChecked: boolean): void {
    if(this.cpc?.metallicTrunking == null) {
      return;
    }

    this.cpc.metallicTrunking.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Earth CPC specific methods
  updateEarthCpc(isChecked: boolean): void {
    if(this.cpc?.earthConductor == null) {
      return;
    }

    this.cpc.earthConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion
}
