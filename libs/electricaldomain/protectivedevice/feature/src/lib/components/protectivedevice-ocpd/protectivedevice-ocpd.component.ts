import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';

import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { DeviceComponent } from 'libs/electricaldomain/common/components/device/src/lib/device/device.component';
import { CircuitProtectionDeviceType, DeviceType, DeviceUseCase, VoltageLevel } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { loader } from '../../transloco.scope';
import { ProtectivedeviceSingleBaseComponent } from '../protectivedevice-single-base';

@Component({
  selector: 'mep-protectivedevice-ocpd',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, TranslocoDirective, DeviceComponent],
  templateUrl: './protectivedevice-ocpd.component.html',
  styleUrl: './protectivedevice-ocpd.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ]
})
export class ProtectivedeviceOcpdComponent extends ProtectivedeviceSingleBaseComponent {

  @Input() set projectId(value: string | null | undefined) {
    this._projectId = value ?? null;
    console.log("%cthis._projectId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }

  @Input() set ownerId(value: string | null | undefined) {
    this._ownerId = value ?? null;
    console.log("%cthis._ownerId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }

  @Input() set locationId(value: string | null | undefined) {
    this._locationId = value ?? null;
    console.log("%cthis._locationId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }

  readonly pdType: CircuitProtectionDeviceType = CircuitProtectionDeviceType.Ocpd;

  readonly useCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Ocpd
  } as DeviceUseCase;

  constructor(
    route: ActivatedRoute,
    translocoService: TranslocoService,
    protectivedeviceFacade: ProtectivedeviceFacade,
    navigationService: ProtectivedeviceSelectorNavigationService,
  ) {
    super(route, translocoService, protectivedeviceFacade, navigationService);
  }
}
