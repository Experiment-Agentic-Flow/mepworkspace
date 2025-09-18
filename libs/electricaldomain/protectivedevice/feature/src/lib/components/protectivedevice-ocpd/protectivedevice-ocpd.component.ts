import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';

import { ProtectivedeviceFacade } from '../../../../../../protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { DeviceComponent } from '../../../../../../common/components/device/src/lib/device/device.component';
import { CircuitProtectionDeviceType, DeviceType, DeviceUseCase, VoltageLevel } from '../../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { loader, providerUiConfig } from '../../transloco.scope';
import { ProtectivedeviceSingleBaseComponent } from '../protectivedevice-single-base';
import { provideUiConfig } from '../../../../../../common/data-access/src/lib/common.functions';
import { UiconfigDirective } from '../../../../../../common/directives/src/lib/uiconfig/uiconfig.directive';

@Component({
    selector: 'mep-protectivedevice-ocpd',
    imports: [CommonModule, MatToolbarModule, TranslocoDirective, DeviceComponent, UiconfigDirective],
    templateUrl: './protectivedevice-ocpd.component.html',
    styleUrl: './protectivedevice-ocpd.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
        provideUiConfig(...providerUiConfig),
    ]
})
export class ProtectivedeviceOcpdComponent extends ProtectivedeviceSingleBaseComponent {

  @Input() set projectId(value: string | null | undefined) {
    this._projectId = value ?? null;
  }

  @Input() set ownerId(value: string | null | undefined) {
    this._ownerId = value ?? null;
  }

  @Input() set locationId(value: string | null | undefined) {
    this._locationId = value ?? null;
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
