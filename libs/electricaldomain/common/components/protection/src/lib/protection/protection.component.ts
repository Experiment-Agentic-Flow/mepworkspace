import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoDirective, provideTranslocoScope } from '@jsverse/transloco';
import { CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceType, DeviceUseCase, VoltageLevel } from '../../../../../data-access/src/lib/common.models';
import { DeviceComponent } from '../../../../device/src/lib/device/device.component';
import { loader } from '../transloco.scope';

@Component({
    selector: 'mep-electricaldomain-protection',
    imports: [CommonModule,
        DeviceComponent,
        TranslocoDirective
    ],
    templateUrl: './protection.component.html',
    styleUrl: './protection.component.scss',
    providers: [
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
    ]
})
export class ProtectionComponent {
  @Input({ required: true }) deviceCombinationEntity!: DeviceCombinationEntity;
  @Input() isInputEnabledValue: boolean | undefined;
  @Output() addDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() removeDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
  @Output() updateIsExemptFromEarthFaultSelectivityChecks = new EventEmitter<{ isExempt: boolean; deviceType: CircuitProtectionDeviceType }>();
  CircuitProtectionDeviceType = CircuitProtectionDeviceType;

  readonly lvOcpdUseCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Ocpd
  };

  readonly lvRcdUseCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Rcd
  };

  readonly lvAfddUseCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Afdd
  };

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    this.addDevice.emit(deviceType);
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.removeDevice.emit(deviceType);
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(event: { isExempt: boolean; deviceType: CircuitProtectionDeviceType }): void {
    this.updateIsExemptFromEarthFaultSelectivityChecks.emit(event);
  }
}