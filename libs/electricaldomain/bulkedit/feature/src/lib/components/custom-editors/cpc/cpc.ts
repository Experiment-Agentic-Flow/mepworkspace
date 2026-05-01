import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, input, inject, CUSTOM_ELEMENTS_SCHEMA, effect, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatToolbar } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  CableFacade,
  Cpc,
  CpcOptions,
  GenericCpcConductor,
  SeparateCpcConductor,
  SeparateCpcConductorOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { BulkEditFacade } from 'libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.facade';
import { BulkEditCpcComponent } from './components/bulkedit-cpc/bulkedit-cpc.component';
import { BulkEditArmouredCpcComponent } from './components/bulkedit-armoured-cpc/bulkedit-armoured-cpc.component';
import { BulkEditEarthCpcComponent } from './components/bulkedit-earth-cpc/bulkedit-earth-cpc.component';
import { BulkEditIntegralCpcComponent } from './components/bulkedit-integral-cpc/bulkedit-integral-cpc.component';
import { BulkEditMetallicConduitCpcComponent } from './components/bulkedit-metallic-conduit-cpc/bulkedit-metallic-conduit-cpc.component';
import { BulkEditMetallicTrunkingCpcComponent } from './components/bulkedit-metallic-trunking-cpc/bulkedit-metallic-trunking-cpc.component';
import { BulkEditSeparateCpcComponent } from './components/bulkedit-separate-cpc/bulkedit-separate-cpc.component';
import { BulkEditSheathedCpcComponent } from './components/bulkedit-sheathed-cpc/bulkedit-sheathed-cpc.component';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { NumberWithUnitsPipe } from 'libs/electricaldomain/common/pipes/numberWithUnits.pipe';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';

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
    BulkEditCpcComponent,
    BulkEditSheathedCpcComponent,
    BulkEditArmouredCpcComponent,
    BulkEditIntegralCpcComponent,
    BulkEditSeparateCpcComponent,
    BulkEditMetallicConduitCpcComponent,
    BulkEditMetallicTrunkingCpcComponent,
    BulkEditEarthCpcComponent,
    OverrideButtonsComponent,
    MatSelectModule,
    NumberWithUnitsPipe,
  ],

  templateUrl: './cpc.html',
  styleUrls: ['./cpc.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CustomCpcEditorComponent implements OnInit, OnDestroy {
  //Input properties from parent component
  cellInfoIp = input.required<any>();
  selectedCableId = input.required<string>();
  cpcIp = input.required<Cpc>();
  // cpcOptsIp = input.required<CpcOptions>();

  cpc: Cpc | undefined | null;
  cpcOpts: CpcOptions | null | undefined;

  private bulkEditFacade = inject(BulkEditFacade);
  private cableFacade = inject(CableFacade);

  showPopup = false;
  value: string;
  isSepAndIntChecked = signal(false);
  areNoneCheckedVar = signal(false);

  isSaveDisabledSignal = computed(() => this.isSepAndIntChecked() || this.areNoneCheckedVar());

  constructor() {}

  ngOnInit(): void {
    this.showPopup = true;
    this.value = this.cpcIp ? JSON.stringify(this.cpcIp()) : '';
    this.cpc = structuredClone(this.cpcIp());
  }

  private readonly cpcOptsEffect = effect(() => {
    let cableId = this.selectedCableId();
    const options = this.bulkEditFacade.rowOptionsSignal()[cableId ?? ''];
    this.cpcOpts = options?.options?.cpc;

  });

  ngOnDestroy(): void {}

  onSave(): void {
    this.showPopup = false;
    this.cellInfoIp().setValue(this.cpc); // This causes the RowUpdating event to fire in the grid.
    this.cellInfoIp().component?.closeEditCell(); // Manually close the popup after saving
  }

  onCancel(): void {
    this.showPopup = false;
    this.cellInfoIp().component?.cancelEditData(); // Manually cancel the edit and close the popup
  }

  getCpcOptions(): void {
    let cableId = this.selectedCableId();
    const options = this.bulkEditFacade.rowOptionsSignal()[cableId ?? ''];

    if (options) {
      this.cpcOpts = options.options.cpc;
    } else {
      this.bulkEditFacade.getRowOptionsForCable(cableId);
    }

    this.cpcOpts = options?.options.cpc;
    console.log('CPCOptions value', JSON.stringify(this.cpcOpts));
  }

  onPopupHiding(event: any): void {
    event.cancel = true; // Cancel the default hiding behavior
    this.showPopup = true; // Manually control the visibility of the popup
    console.log('Popup hiding, event: ', event);
  }

  //#region Common
  isSepIntError(): boolean {
    const result = this.cableFacade.isSepAndIntChecked(this.cpc, this.cpcOpts);
    this.isSepAndIntChecked.set(result);
    return result;
  }

  areNoneCheckedError(): boolean {
    const result = this.cableFacade.areNoneChecked(this.cpc, this.cpcOpts);
    this.areNoneCheckedVar.set(result);
    return result;
  }

  private validateCpc(): void {
    this.isSepIntError();
    this.areNoneCheckedError();
  }

  isSaveDisabled(): boolean {
    return this.isSaveDisabledSignal();
  }
  //#endregion

  //#region Separate CPC specific methods
  onUpdateIsChecked(checked: boolean) {
    this.cpc.separateConductor.isUsed = checked;
    this.validateCpc();
  }

  onUpdateIsAuto(isAuto: boolean) {
    this.cpc.separateConductor.isAuto = !isAuto;
  }

  // onUpdateSizeId(event: MatSelectChange) {
  //   this.cpc.separateConductor.sizeId = event.value;
  // }

  onUpdateSizeId(event: any) {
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
    this.showPopup = true;
    this.cpc.integralConductor = { isUsed: isChecked };
    this.validateCpc();
  }
  //#endregion

  //#region Sheathed CPC specific methods
  updateSheathedCpc(isChecked: boolean): void {
    this.showPopup = true;
    this.cpc.sheathedConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Armoured CPC specific methods
  updateArmouredCpc(isChecked: boolean): void {
    this.showPopup = true;
    this.cpc.armouredConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Metallic Conduit CPC specific methods
  updateMetallicConduitCpc(isChecked: boolean): void {
    this.showPopup = true;
    this.cpc.metallicConduit.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Metallic Trunking CPC specific methods
  updateMetallicTrunkingCpc(isChecked: boolean): void {
    this.showPopup = true;
    this.cpc.metallicTrunking.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion

  //#region Earth CPC specific methods
  updateEarthCpc(isChecked: boolean): void {
    this.showPopup = true;
    this.cpc.earthConductor.isUsed = isChecked;
    this.validateCpc();
  }
  //#endregion
}
