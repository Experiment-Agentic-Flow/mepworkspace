import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import {
  getSelectionOptionDisplayValue,
  getSelectionOptionValue,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { setMaxCableSize } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.actions';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import {
  CableSizing,
  CableSizingOptions,
  LoadEntity,
} from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-load-circuit-cable-sizing',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [FormsModule, MatInputModule, MatSelectModule, TranslocoDirective],
  templateUrl: './load-circuit-cable-sizing.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./load-circuit-cable-sizing.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadCircuitCableSizingComponent implements OnInit {
  cableSizing: CableSizing | undefined;
  cableSizingOptions: CableSizingOptions | undefined;
  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private loadFacade: LoadFacade,
    private readonly store: Store<LoadEntity>
  ) {
    this.isInputEnabledSignal = loadFacade.inputEnabledSignal;
    this.initialize();
  }

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-load-circuit-cable-sizing');

    this.loadFacade.fetchedLoad$.subscribe((load) => {
      //console.log('%cIn fetchedLoad$ in mep-load-circuit-cable-sizing', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.cableSizing = load.cableSizing;
      }
    });

    this.loadFacade.cableSizingOptions$.subscribe((cableSizingOpts) => {
      //console.log('%cIn cableSizingOptions$ in mep-load-circuit-cable-sizing', 'background: black; color: LightGreen');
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
    return (
      this.isAutoCableSize() &&
      this.cableSizingOptions!.maxCableSize !== undefined &&
      this.cableSizingOptions!.maxCableSize.available
    );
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
    var maxCableSizeDisplayValue = getSelectionOptionDisplayValue(
      this.cableSizingOptions!.maxCableSize.availableOptions,
      this.cableSizing!.maxCableSize
    );
    return maxCableSizeDisplayValue !== undefined ? maxCableSizeDisplayValue : null;
  }
  set maxCableSizeDisplayValue(displayValue: string | null) {}

  onUpdateMaxCableSize(matSelectChange: MatSelectChange): void {
    console.log('Entered the "onUpdateMaxCableSize" function');
    var maxCableSizeValue = getSelectionOptionValue(
      this.cableSizingOptions!.maxCableSize.availableOptions,
      matSelectChange.value
    );
    this.cableSizing!.maxCableSize = maxCableSizeValue !== undefined ? maxCableSizeValue : null;

    //console.log("Called the \"setMaxCableSize\" action");
    this.store!.dispatch(setMaxCableSize({ maxCableSize: this.cableSizing!.maxCableSize }));
  }
}
