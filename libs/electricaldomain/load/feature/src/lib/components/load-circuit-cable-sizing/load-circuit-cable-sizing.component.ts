import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { setMaxCableSize } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.actions';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { CableSizing, CableSizingOptions, LoadEntity } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';

@Component({
  selector: 'mep-load-circuit-cable-sizing',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './load-circuit-cable-sizing.component.html',
  styleUrls: ['./load-circuit-cable-sizing.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadCircuitCableSizingComponent implements OnInit {
  cableSizing: CableSizing | undefined;
  cableSizingOptions: CableSizingOptions | undefined;

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.initialize();
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-circuit-cable-sizing');

    this.loadFacade.fetchedLoad$.pipe().subscribe(load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-circuit-cable-sizing', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.cableSizing = load.cableSizing;
      }
    });

    this.loadFacade.cableSizingOptions$.pipe().subscribe(cableSizingOpts => {
      //console.log('%cIn cableSizingOptions$.pipe() in mep-load-circuit-cable-sizing', 'background: black; color: LightGreen');
      if (cableSizingOpts !== null && cableSizingOpts !== undefined) {
        this.cableSizingOptions = cableSizingOpts;
      }
    });
  }

  //
  // "Show" region
  //

  showLoadCircuitCableSizing(): boolean {
    return this.cableSizingOptions !== undefined;
  }

  showMaxCableSize(): boolean {
    return this.isAutoCableSize() &&
    this.cableSizingOptions!.maxCableSize !== undefined && this.cableSizingOptions!.maxCableSize.available;
  }

  //
  // "Cable Sizing" region
  //

  isConnectedToCable(): boolean {
    return this.cableSizingOptions!.isConnectedToCable;
  }

  isAutoCableSize(): boolean {
    return this.cableSizingOptions!.isAutoCableSize;
  }

  get maxCableSizeDisplayValue(): string | null {
    return this.getSelectionOptionDisplayValue(this.cableSizingOptions!.maxCableSize.availableOptions, this.cableSizing!.maxCableSize);
  }
  set maxCableSizeDisplayValue(value: string | null) {
  }

  getSelectionOptionDisplayValue<T>(selectionOptions: Array<SelectionOption<T>>, value: T): string | null {
    for (let option of selectionOptions) {
      if (option.value == value) {
        console.log("getSelectionOptionDisplayValue-> option.displayValue: " + option.displayValue);
        return option.displayValue;
      }
    }

    return null;
  }

  onUpdateMaxCableSize(matSelectChange: MatSelectChange): void {
    console.log("Entered the \"onUpdateMaxCableSize\" function");
    this.cableSizing!.maxCableSize = this.getSelectionOptionValue(this.cableSizingOptions!.maxCableSize.availableOptions, matSelectChange.value);

    //console.log("Called the \"setMaxCableSize\" action");
    this.store!.dispatch(setMaxCableSize({ maxCableSize: this.cableSizing!.maxCableSize }));
  }

  getSelectionOptionValue<T>(selectionOptions: Array<SelectionOption<T>>, displayValue: string | null): T | null {
    for (let option of selectionOptions) {
      if (option.displayValue == displayValue) {
        console.log("getSelectionOptionValue-> option.value: " + option.value);
        return option.value;
      }
    }

    return null;
  }

  //
  // "Strings" region
  //

  getStringLoadCircuitCableSizing(): string {
    // en string
    return "Load Circuit Cable Sizing";

    // nl string
    //return "Kabeldimensionering belastingsstroomkring";
  }

  getStringCableSizeLimitCaption(): string {
    // en string
    return "Limit maximum cable size to";

    // nl string
    //return "Maximale kabeldoorsnede beperkt tot";
  }

  getStringFixedCableSizeCaption(): string {
    // en string
    return "Cable size fixed at (mm²)";

    // nl string
    //return "Kabeldoorsnede gefixeerd op (mm²)";
  }

  getStringNotConnectedToCable(): string {
    // en string
    return "The load is not connected to a cable.";

    // nl string
    //return "De belasting is niet aangesloten op een kabel.";
  }
}