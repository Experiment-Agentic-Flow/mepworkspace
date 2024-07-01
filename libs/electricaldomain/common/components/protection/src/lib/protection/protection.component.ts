import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslocoDirective, provideTranslocoScope } from '@ngneat/transloco';
import { CircuitProtectionDeviceType, Ocpd } from '../../../../../data-access/src/lib/common.models';
import { DeviceComponent } from '../../../../device/src/lib/device/device.component';
import { loader } from '../transloco.scope';
import { DeviceType, DeviceUseCase, VoltageLevel } from '@hcworkspace/electricaldomain/protectivedevice/data-access';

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
  @Input({ required: false }) useCase: DeviceUseCase | null | undefined;
  CircuitProtectionDeviceType = CircuitProtectionDeviceType;
}
