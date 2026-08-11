import { CUSTOM_ELEMENTS_SCHEMA, Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';

import { loader, providerUiConfig } from '../../transloco.scope';
import { ProtectivedeviceSingleBaseComponent } from '../protectivedevice-single-base';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { DeviceComponent } from 'libs/electricaldomain/common/components/device/src/lib/device/device.component';
import { provideUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import {
  CircuitProtectionDeviceType,
  DeviceUseCase,
  VoltageLevel,
  DeviceType,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { UiconfigDirective } from 'libs/electricaldomain/common/directives/src/lib/uiconfig/uiconfig.directive';

@Component({
  selector: 'mep-protectivedevice-addonrcd',
  imports: [MatToolbarModule, TranslocoDirective, DeviceComponent, UiconfigDirective],
  templateUrl: './protectivedevice-addonrcd.component.html',
  styleUrl: './protectivedevice-addonrcd.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
    provideUiConfig(...providerUiConfig),
  ],
})
export class ProtectivedeviceAddonrcdComponent extends ProtectivedeviceSingleBaseComponent {
  @Input() set projectId(value: string | null | undefined) {
    this._projectId = value ?? null;
  }

  @Input() set ownerId(value: string | null | undefined) {
    this._ownerId = value ?? null;
  }

  @Input() set locationId(value: string | null | undefined) {
    this._locationId = value ?? null;
  }

  readonly pdType: CircuitProtectionDeviceType = CircuitProtectionDeviceType.AddOnRcd;

  readonly useCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Rcd,
  } as DeviceUseCase;

  constructor(
    route: ActivatedRoute,
    translocoService: TranslocoService,
    protectivedeviceFacade: ProtectivedeviceFacade,
    navigationService: ProtectivedeviceSelectorNavigationService,
    gainsightHelperService: GainsightHelperService,
    uiConfigReaderService: UiConfigReaderService
  ) {
    super(
      route,
      translocoService,
      protectivedeviceFacade,
      navigationService,
      gainsightHelperService,
      uiConfigReaderService
    );
  }

  ocpdHasRcd(): boolean {
    return !!this.deviceCombinationEntity?.options?.ocpd?.hasRcd;
  }
}
