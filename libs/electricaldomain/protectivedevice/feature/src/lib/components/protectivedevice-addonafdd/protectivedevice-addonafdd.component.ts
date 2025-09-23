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
import { UiConfigReaderService } from '../../../../../../common/directives/src/lib/services/uiconfigreader.services';
import { provideUiConfig } from '../../../../../../common/data-access/src/lib/common.functions';
import { UiconfigDirective } from '../../../../../../common/directives/src/lib/uiconfig/uiconfig.directive';

@Component({
    selector: 'mep-protectivedevice-addonafdd',
    imports: [CommonModule, MatToolbarModule, TranslocoDirective, DeviceComponent, UiconfigDirective],
    templateUrl: './protectivedevice-addonafdd.component.html',
    styleUrl: './protectivedevice-addonafdd.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
        provideUiConfig(...providerUiConfig),
    ]
})
export class ProtectivedeviceAddonafddComponent extends ProtectivedeviceSingleBaseComponent {

  @Input() set projectId(value: string | null | undefined) {
    this._projectId = value ?? null;
  }

  @Input() set ownerId(value: string | null | undefined) {
    this._ownerId = value ?? null;
  }

  @Input() set locationId(value: string | null | undefined) {
    this._locationId = value ?? null;
  }

  readonly pdType: CircuitProtectionDeviceType = CircuitProtectionDeviceType.AddOnAfdd;

  readonly useCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Afdd
  } as DeviceUseCase;

  constructor(
    route: ActivatedRoute,
    translocoService: TranslocoService,
    protectivedeviceFacade: ProtectivedeviceFacade,
    navigationService: ProtectivedeviceSelectorNavigationService,
    uiConfigReaderService: UiConfigReaderService
  ) {
    super(route, translocoService, protectivedeviceFacade, navigationService);
  
  }

  ocpdHasAfdd(): boolean {
    return !!this.deviceCombinationEntity?.options?.ocpd?.hasAfdd;
  }
}
