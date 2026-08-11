import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import {
  EarthFaultDisconnectionTime,
  EarthFaultDisconnectionTimeOptions,
  MaxDisconnectionTimeMode,
} from '../../../../../data-access/src/lib/common.models';
import { loader } from '../transloco.scope';
import { NumberWithUnitsPipe } from '../../../../../../common/pipes/numberWithUnits.pipe';

@Component({
  selector: 'mep-earth-fault-disconnection-limit',
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
    TranslocoDirective,
    NumberWithUnitsPipe,
  ],
  templateUrl: './earth-fault-disconnection-limit.component.html',
  styleUrls: ['./earth-fault-disconnection-limit.component.scss', '../../../../../styles/common.styles.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ],
})
export class EarthFaultDisconnectionLimitComponent implements OnInit {
  @Input() earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  @Input() earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;
  @Input() showEarthFaultTable: boolean | undefined;
  @Input() isInputEnabledValue: boolean | undefined;

  @Output() updateMaxDisconnectionTimeMode = new EventEmitter();
  @Output() updateDisconnectionTime = new EventEmitter();

  MaxDisconnectionTimeMode = MaxDisconnectionTimeMode;

  constructor() {}

  ngOnInit(): void {}

  //
  // "Show" region
  //

  showEarthFaultDisconnectionLimit(): boolean {
    return (
      this.earthFaultDisconnectionTimeOptions !== undefined &&
      this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode !== undefined &&
      this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode.available &&
      this.earthFaultDisconnectionTimeOptions.disconnectionTime !== undefined &&
      this.earthFaultDisconnectionTimeOptions.disconnectionTime.available
    );
  }

  showEarthFaultDisconnectionLimitInfo(): boolean {
    return (
      this.earthFaultDisconnectionTimeOptions !== undefined &&
      this.earthFaultDisconnectionTimeOptions.earthFaultDisconnectionLimitInfo !== undefined &&
      this.earthFaultDisconnectionTimeOptions.earthFaultDisconnectionLimitInfo !== null &&
      this.earthFaultDisconnectionTimeOptions.earthFaultDisconnectionLimitInfo != ''
    );
  }

  //
  // "MaxDisconnectionTimeMode" region
  //

  onClickAuto(): void {
    console.log('Auto chip clicked');
    this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode = MaxDisconnectionTimeMode.Auto;

    this.updateMaxDisconnectionTimeMode.emit();
  }

  onClickFixed(): void {
    console.log('Fixed chip clicked');
    this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode = MaxDisconnectionTimeMode.Fixed;

    this.updateMaxDisconnectionTimeMode.emit();
  }

  isAuto(): boolean {
    return this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto;
  }

  isFixed(): boolean {
    return this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Fixed;
  }

  get isInputEnabled(): boolean {
    return this.isInputEnabledValue !== undefined ? this.isInputEnabledValue : true;
  }

  //
  // "DisconnectionTime" region
  //

  onUpdateDisconnectionTime(): void {
    console.log('Entered the "onUpdateDisconnectionTime" function');
    this.updateDisconnectionTime.emit();
  }

  //
  // "Strings" region
  //

  getStringAuto(): string {
    return this.earthFaultDisconnectionTimeOptions!.maxDisconnectionTimeMode.availableOptions[0].displayValue!;
  }

  getStringFixed(): string {
    return this.earthFaultDisconnectionTimeOptions!.maxDisconnectionTimeMode.availableOptions[1].displayValue!;
  }
}
