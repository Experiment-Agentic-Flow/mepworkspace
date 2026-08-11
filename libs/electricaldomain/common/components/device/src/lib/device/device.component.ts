import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  WritableSignal,
  effect,
  inject,
  signal,
  untracked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { timer } from 'rxjs';
import {
  formatDeviceRating,
  getDeviceName,
  getDeviceUITypeName,
  provideUiConfig,
} from '../../../../../data-access/src/lib/common.functions';
import {
  CircuitProtectionDeviceType,
  DefaultRegulation,
  DeviceUseCase,
  ProtectiveDevice,
  Regulation,
} from '../../../../../data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { componentSpecificLoader, providerUiConfig } from '../../../../transloco.scope';
import { EVENT_ED_PD_EDITOR } from '../../../../../data-access/src/lib/common.constants';

@Component({
  selector: 'mep-electricaldomain-device',
  imports: [FormsModule, TranslocoDirective, MatIconModule, MatTooltipModule],
  templateUrl: './device.component.html',
  styleUrl: './device.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: componentSpecificLoader,
    }),
    provideUiConfig(...providerUiConfig),
  ],
})
export class DeviceComponent implements OnInit {
  @Input({ required: true }) header: string = '<SPECIFYHEADER>';
  @Input({ required: true }) deviceType!: CircuitProtectionDeviceType;
  @Input({ required: true }) isDeviceMandatory!: boolean;
  @Input({ required: true })
  set device(value: ProtectiveDevice | null) {
    this.deviceValue = value;
    this.isDeviceAdded.set(value !== null);
  }
  get device(): ProtectiveDevice | null {
    return this.deviceValue;
  }
  @Input({ required: false }) useCase: DeviceUseCase | null | undefined;
  @Input({ required: false }) ocpdHasRcd: boolean | undefined;
  @Input({ required: false }) ocpdHasAfdd: boolean | undefined;
  @Input({ required: false }) regulation: Regulation | undefined;
  @Input() isInputEnabledValue: boolean | undefined;
  @Input() calculatedNominalRating?: number | null;
  @Input({ required: false }) selectivityChecksOptsAvailable?: boolean;
  @Input({ required: false }) showSwitch: boolean = true;

  @Output() addDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() removeDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() updateIsExemptFromEarthFaultSelectivityChecks = new EventEmitter<{
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }>();

  private deviceValue!: ProtectiveDevice | null;
  private isDeviceAdded: WritableSignal<boolean> = signal(false);

  CircuitProtectionDeviceType = CircuitProtectionDeviceType;

  private readonly SPINNER_DELAY = 150;
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  showSpinner: boolean = false;

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService
  ) {
    effect(() => {
      this.isDeviceAdded();
      untracked(() => {
        this.updateShowSpinner();
      });
    });
  }

  ngOnInit(): void {
    if (this.regulation === undefined) {
      this.regulation = DefaultRegulation;
    }
  }

  showDevice(): boolean {
    return this.isDeviceMandatory !== undefined && this.deviceValue !== undefined;
  }

  switchClickOnOff(onOff: boolean): void {
    this.isDeviceAdded.set(onOff);
    const aptrinsicObject = {
      IsProtectiveDeviceOn: onOff,
      DeviceUIType: getDeviceUITypeName(this.deviceType),
    };

    if (onOff) {
      this.addDevice.emit(this.deviceType);
      this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_EDITOR, aptrinsicObject);
    } else {
      this.removeDevice.emit(this.deviceType);
      this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_EDITOR, aptrinsicObject);
    }
  }

  isCheckedOnOff(): boolean {
    if (this.isDeviceMandatory) {
      return true;
    }

    if (this.rcdCannotBeSelected() || this.afddCannotBeSelected()) {
      return false;
    }

    return this.isDeviceAdded();
  }

  isDisabledOnOff(): boolean {
    return this.isDeviceMandatory || this.rcdCannotBeSelected() || this.afddCannotBeSelected();
  }

  private showingDeviceDetailsIsRequired(): boolean {
    return (
      this.isDeviceMandatory || (this.isDeviceAdded() && !this.rcdCannotBeSelected() && !this.afddCannotBeSelected())
    );
  }

  showDeviceDetails(): boolean {
    const showDeviceDetails = this.getDeviceName() !== '' && this.showingDeviceDetailsIsRequired();

    if (showDeviceDetails) {
      this.showSpinner = false;
    }

    return showDeviceDetails;
  }

  private shouldShowSpinner(): boolean {
    return this.getDeviceName() === '' && this.showingDeviceDetailsIsRequired();
  }

  private updateShowSpinner() {
    if (this.shouldShowSpinner()) {
      timer(this.SPINNER_DELAY).subscribe(() => {
        this.showSpinner = true;
      });
    }
  }

  rcdCannotBeSelected(): boolean {
    return this.deviceType === CircuitProtectionDeviceType.AddOnRcd && this.ocpdHasRcd !== undefined && this.ocpdHasRcd;
  }

  afddCannotBeSelected(): boolean {
    return (
      this.deviceType === CircuitProtectionDeviceType.AddOnAfdd && this.ocpdHasAfdd !== undefined && this.ocpdHasAfdd
    );
  }

  getDeviceName(): string {
    return getDeviceName(
      this.deviceValue,
      this.translocoService.translate('common.device.auto'),
      this.calculatedNominalRating
    );
  }

  changeDevice(): void {
    this.navigationService.deviceType = this.deviceType;
    this.navigationService.deviceUseCase = this.useCase === undefined ? null : this.useCase;
    this.router.navigate(['/pd/selector'], { queryParams: { reg: this.regulation }, queryParamsHandling: 'merge' });
    this.navigationService.selectedDevice = this.deviceValue;
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_EDITOR, {
      ChangeDeviceClicked: 'Clicked',
    });
  }

  showMsgWhenCheckHidden(): boolean {
    if (!this.shouldShowSpinner()) {
      return (
        !this.showSwitch && !this.showDeviceDetails() && !this.rcdCannotBeSelected() && !this.afddCannotBeSelected()
      );
    }
    return false;
  }

  get isInputEnabled(): boolean {
    return this.isInputEnabledValue !== undefined ? this.isInputEnabledValue : true;
  }

  get isExemptFromEarthFaultSelectivityChecks(): boolean {
    return this.deviceValue?.isExemptFromEarthFaultSelectivityChecks ?? false;
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(isChecked: boolean): void {
    if (!this.deviceValue) {
      return;
    }
    const formattedRating = formatDeviceRating(
      this.deviceValue,
      this.translocoService.translate('common.device.auto'),
      this.deviceValue.isAutoRating ? this.calculatedNominalRating : this.deviceValue.rating
    );
    const aptrinsicObject = {
      SelectedRCD: [
        this.deviceValue.manufacturer,
        this.deviceValue.family,
        this.deviceValue.type,
        this.deviceValue.protection,
        formattedRating,
      ].join(' '),
      IsExemptedFromEarthFaultSelectivityChecks: isChecked,
    };
    this.updateIsExemptFromEarthFaultSelectivityChecks.emit({ isExempt: isChecked, deviceType: this.deviceType });
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_EDITOR, aptrinsicObject);
  }
}
