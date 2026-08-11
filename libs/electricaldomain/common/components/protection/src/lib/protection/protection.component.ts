import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoDirective, provideTranslocoScope } from '@jsverse/transloco';
import { CircuitProtectionDeviceType, DeviceCombinationEntity } from '../../../../../data-access/src/lib/common.models';
import { DeviceComponent } from '../../../../device/src/lib/device/device.component';
import { loader } from '../transloco.scope';
import {
  LV_AFDD_USE_CASE,
  LV_OCPD_USE_CASE,
  LV_RCD_USE_CASE,
} from 'libs/electricaldomain/common/data-access/src/lib/common.use-cases';

@Component({
  selector: 'mep-electricaldomain-protection',
  imports: [DeviceComponent, TranslocoDirective],
  templateUrl: './protection.component.html',
  styleUrl: './protection.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ],
})
export class ProtectionComponent {
  @Input({ required: true }) deviceCombinationEntity!: DeviceCombinationEntity;
  @Input() isInputEnabledValue: boolean | undefined;
  @Output() addDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() removeDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() updateIsExemptFromEarthFaultSelectivityChecks = new EventEmitter<{
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }>();
  CircuitProtectionDeviceType = CircuitProtectionDeviceType;

  readonly lvOcpdUseCase = LV_OCPD_USE_CASE;
  readonly lvRcdUseCase = LV_RCD_USE_CASE;
  readonly lvAfddUseCase = LV_AFDD_USE_CASE;

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    this.addDevice.emit(deviceType);
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.removeDevice.emit(deviceType);
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(event: {
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }): void {
    this.updateIsExemptFromEarthFaultSelectivityChecks.emit(event);
  }
}
