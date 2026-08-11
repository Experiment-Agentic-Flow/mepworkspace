import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input, signal, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { DxPopupModule, DxButtonModule, DxLoadIndicatorModule } from 'devextreme-angular';
import {
  CableEuroClassificationOptions,
  CableEuroClassification,
  EuroClass,
  SmokeProduction,
  FlamingDroplets,
  Acidity,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { MatToolbar } from '@angular/material/toolbar';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { CableService } from 'libs/electricaldomain/cable/data-access/src/lib/services/cable.services';
import {
  getEuroClassificationDisplayValue,
  getNormalizedEuroClassification,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';

@Component({
  selector: 'custom-euro-class-editor',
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
    DxLoadIndicatorModule,
  ],
  templateUrl: './euro-class.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './euro-class.component.scss',
})
export class CustomEuroClassEditorComponent implements OnInit, OnDestroy {
  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
      this.sub = undefined;
    }
  }
  private readonly cableService = inject(CableService);
  private readonly translocoService = inject(TranslocoService);

  private sub: Subscription;
  showPopup = false;

  //Input properties from parent component
  cellInfoIp = input.required<any>();
  ecIp = input.required<CableEuroClassification>();
  optsIp = input<CableEuroClassificationOptions>();
  ecInitDisplayValueIp = input<string>();

  //Local variables
  opts: CableEuroClassificationOptions;
  ec: CableEuroClassification;
  value: string;
  isLoaded = signal(false);
  isInputEnabledSignal = signal(true);

  private euroClassOptionMap: Map<number, SelectionOption<EuroClass>> = new Map();
  currentStateEuroClassSignal = signal<number | undefined>(undefined);

  ngOnInit(): void {
    this.isLoaded.set(true);
    this.value = this.ecInitDisplayValueIp();
    this.ec = { ...this.ecIp() };
    this.showPopup = true;
    if (!this.optsIp()) {
      this.updateEuroClassOptions();
    } else {
      this.opts = this.optsIp();
    }
  }

  onSave(): void {
    this.showPopup = false;
    let displayValue = getEuroClassificationDisplayValue(this.ec, this.opts);

    // If euro class is set to Undefined, reset SmokeProduction, FlamingDroplets and Acidity
    if (this.ec.euroClass === EuroClass.Undefined) {
      this.ec = {
        euroClass: EuroClass.Undefined,
        smokeProduction: SmokeProduction.Undefined,
        flamingDroplets: FlamingDroplets.Undefined,
        acidity: Acidity.Undefined,
      };
    } else {
      this.ec = getNormalizedEuroClassification(this.ec, this.opts);
    }

    const undefinedString = this.translocoService.translate('bulkedit.cable.euroClass.undefined');

    const dpNameParts = [
      this.opts?.euroClass?.available
        ? (this.opts.euroClass.availableOptions.find((o) => o.value === this.ec.euroClass)?.displayValue ?? null)
        : null,
      this.opts?.smokeProduction?.available
        ? (this.opts.smokeProduction.availableOptions.find((o) => o.value === this.ec.smokeProduction)?.displayValue ??
          null)
        : null,
      this.opts?.flamingDroplets?.available
        ? (this.opts.flamingDroplets.availableOptions.find((o) => o.value === this.ec.flamingDroplets)?.displayValue ??
          null)
        : null,
      this.opts?.acidity?.available
        ? (this.opts.acidity.availableOptions.find((o) => o.value === this.ec.acidity)?.displayValue ?? null)
        : null,
    ].filter((v): v is string => v !== null && v !== undefined && v !== '' && v !== undefinedString);

    displayValue = dpNameParts.length > 0 ? dpNameParts.join(', ') : undefinedString;

    this.cellInfoIp().setValue({ ec: this.ec, displayValue: displayValue }); // Update the cell value with the new Euro Classification and display value. This causes the RowUpdating event to fire in the grid.
    this.cellInfoIp().component?.closeEditCell(); // Manually close the popup after saving
  }

  onCancel(): void {
    this.showPopup = false;
    this.cellInfoIp().component?.cancelEditData(); // Manually cancel the edit and close the popup
  }

  // This method is similar to `onUpdateEuroClass` in `CableEuroClassUi`, but simplified for the bulk edit.
  onUpdateEuroClass(
    event: MatSelectChange<EuroClass>,
    euroClass: CableEuroClassification,
    options: CableEuroClassificationOptions | undefined
  ): void {
    let varEuroClass = euroClass;
    varEuroClass.euroClass = event.value;

    if (!options) {
      return;
    }

    // Optimize lookup using a Map for O(1) access
    // The map is updated only when options change, to avoid rebuilding it on every user selection
    this.updateEuroClassOptions();

    const currentStateEuroClassId = this.currentStateEuroClassSignal();
    const userSelectedOption = this.euroClassOptionMap.get(event.value);
    const currentStateOption =
      currentStateEuroClassId !== undefined ? this.euroClassOptionMap.get(currentStateEuroClassId) : undefined;

    if (userSelectedOption && currentStateOption && event.value !== this.currentStateEuroClassSignal()) {
      this.currentStateEuroClassSignal.set(event.value);
    }
  }

  updateCableTypeOptionMap(opts: CableEuroClassificationOptions): void {
    if (this.euroClassOptionMap.size === 0) {
      for (const option of opts.euroClass.availableOptions) {
        this.euroClassOptionMap.set(option.value, option);
      }
    }
  }

  updateEuroClassOptions(): void {
    this.sub = this.cableService.getCableEuroClassificationOptions(this.ec.euroClass).subscribe({
      next: (options) => {
        console.log('Fetched Euro Classification Options:', options);
        this.opts = options;
        this.updateCableTypeOptionMap(options);
      },
      error: (error) => {
        console.error('Error fetching Euro Classification Options:', error);
      },
    });
  }
}
