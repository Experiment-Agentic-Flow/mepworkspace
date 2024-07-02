import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslocoDirective, provideTranslocoScope } from '@ngneat/transloco';
import { CircuitProtectionDeviceType, DeviceType, DeviceUseCase, Ocpd, ProtectiveDevice, VoltageLevel } from '../../../../../data-access/src/lib/common.models';
import { DeviceComponent } from '../../../../device/src/lib/device/device.component';
import { loader } from '../transloco.scope';

@Component({
  selector: 'mep-electricaldomain-protection',
  standalone: true,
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
  @Input({ required: true }) ocpd!: Ocpd;
  @Input({ required: true }) rcd!: ProtectiveDevice | null;
  CircuitProtectionDeviceType = CircuitProtectionDeviceType;

  lvOcpdUseCase(): DeviceUseCase {
    return {
      voltageLevel: VoltageLevel.LowVoltage,
      deviceType: DeviceType.Ocpd
    }
  }

  lvRcdUseCase(): DeviceUseCase {
    return {
      voltageLevel: VoltageLevel.LowVoltage,
      deviceType: DeviceType.Rcd
    }
  }
}
