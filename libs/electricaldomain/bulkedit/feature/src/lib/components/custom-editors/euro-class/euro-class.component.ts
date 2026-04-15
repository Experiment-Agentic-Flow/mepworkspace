import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  OnInit,
  Output,
  inject,
  input,
  signal,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import {
  CableEuroClassificationOptions,
  CableEuroClassification,
  EuroClass,
  SmokeProduction,
  Acidity,
  FlamingDroplets,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { MatToolbar } from '@angular/material/toolbar';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { CableService } from 'libs/electricaldomain/cable/data-access/src/lib/services/cable.services';
import { getEuroClassificationDisplayValue } from '@hcworkspace/electricaldomain/bulkedit/data-access';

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
  ],
  templateUrl: './euro-class.component.html',
  styleUrl: './euro-class.component.scss',
})
export class CustomEuroClassEditorComponent implements OnInit, OnDestroy {
  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
  private cableService = inject(CableService);
  private sub: Subscription;
  showPopup = false;

  cellInfo = input.required<any>();
  value: any;
  //@Input() value: any;
  @Input() ec: CableEuroClassification;
  @Input() ecdisplayvalue: string; // This is the pre-formatted display value for the Euro Classification, passed from the grid for display in the editor
  //@Input() opts: CableEuroClassificationOptions; // Add any additional inputs needed for the editor
  @Output() valueChange = new EventEmitter<any>();

  cellInfoLocal: any = {};
  // value = input<any>();
  // ec = input<CableEuroClassification>();
  // opts = input<CableEuroClassificationOptions>();

  //valueChange = output<CableEuroClassification>();

  opts: CableEuroClassificationOptions;

  outputValue = signal<CableEuroClassification>({
    euroClass: EuroClass.Undefined,
    smokeProduction: SmokeProduction.Undefined,
    acidity: Acidity.Undefined,
    flamingDroplets: FlamingDroplets.Undefined,
  });

  outputDisplayValue = signal<string>('');

  isLoaded = signal(false);
  isInputEnabledSignal = signal(true);

  private euroClassOptionMap: Map<number, SelectionOption<EuroClass>> = new Map();
  currentStateEuroClassSignal = signal<number | undefined>(undefined);

  ngOnInit(): void {
    console.log('CustomEuroClassEditorComponent initialized with EC:', this.ec);
    this.isLoaded.set(true);
    this.value = this.ecdisplayvalue;
    this.outputValue.set(this.ec);
    this.showPopup = true;
    this.updateEuroClassOptions();
  }

  onUpdateSmokeProduction(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.smokeProduction = event.value;
    this.outputValue.set(varEuroClass);
  }

  onUpdateFlamingDroplets(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.flamingDroplets = event.value;
    this.outputValue.set(varEuroClass);
  }

  onUpdateAcidity(event: MatSelectChange, euroClass: CableEuroClassification): void {
    console.log(event);
    let varEuroClass = euroClass;
    varEuroClass.acidity = event.value;
    this.outputValue.set(varEuroClass);
  }

  onSave(): void {
    console.log('On Save triggered with value:', this.outputValue());
    this.showPopup = false;
    let displayValue = getEuroClassificationDisplayValue(this.outputValue(), this.opts);
    
    this.cellInfo().data.euroClassification = this.outputValue(); // Update the underlying data with the new Euro Classification object
    this.cellInfo().setValue(this.outputValue());
    this.valueChange.emit({ newData: { euroClassification: this.outputValue() }, cellInfo: this.cellInfo() });
    this.value = displayValue; // Update the component's value property for immediate display
  }

  onCancel(): void {
    console.log('On Cancel triggered with value:', this.outputValue());
    console.log('Resetting to initial EC value:', this.ec);
    this.outputValue.set(this.ec); // Reset to initial value on cancel
    //this.cellInfo().cancelEdit();
    this.showPopup = false;
  }

  onUpdateEuroClass(
    event: MatSelectChange<EuroClass>,
    euroClass: CableEuroClassification,
    options: CableEuroClassificationOptions | undefined
  ): void {
    console.log(event);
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
      this.outputValue.set(varEuroClass);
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
    this.sub = this.cableService.getCableEuroClassificationOptions(this.outputValue().euroClass).subscribe({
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
