import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Input, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';

import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { DeviceComponent } from 'libs/electricaldomain/common/components/device/src/lib/device/device.component';
import { CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceType, DeviceUseCase, NavigationServiceAction, VoltageLevel } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { loader } from '../../transloco.scope';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';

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
export class ProtectivedeviceOcpdComponent {
  private _projectId: string | null = null;
  private _ownerId: string | null = null;
  private _locationId: string | null = null;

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

  deviceCombinationEntity: DeviceCombinationEntity | undefined;

  isApplyingSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyingSignal;  
  isApplyEnabledSignal: Signal<boolean> = signal(true);

    CircuitProtectionDeviceType = CircuitProtectionDeviceType;
  
    readonly lvOcpdUseCase: DeviceUseCase = {
      voltageLevel: VoltageLevel.LowVoltage,
      deviceType: DeviceType.Ocpd
    };
  
  constructor(
    route: ActivatedRoute, 
    translocoService: TranslocoService,
    private protectivedeviceFacade: ProtectivedeviceFacade, 
    private navigationService: ProtectivedeviceSelectorNavigationService, 
  ) {

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    protectivedeviceFacade.deviceCombinationEntity$.pipe(takeUntilDestroyed()).subscribe((deviceCombinationEntity) => {

      if (!deviceCombinationEntity) { return; }

      this.deviceCombinationEntity = deviceCombinationEntity;

      this.navigationService.deviceCallerPath = `/pd/ocpd/${this._projectId}/${this._ownerId}/${this._locationId}`;
    });
  }

  ngOnInit(): void {

    if (!this._projectId || !this._ownerId || !this._locationId) { return; }

    if (this.navigationService.action === NavigationServiceAction.Select) {
      this.protectivedeviceFacade.handleNavigationAction(this._projectId, this._ownerId, this._locationId);
    }
    else {
      this.protectivedeviceFacade.getCombinationOptions(this._projectId, this._ownerId, this._locationId);
    }
  }

  showProtectiveDevice(): boolean {
    return !!this.deviceCombinationEntity && this.navigationService.showPdc(this.deviceCombinationEntity);
  }

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    if (this._projectId && this._ownerId && this._locationId) {
      this.protectivedeviceFacade.addDevice(this._projectId, this._ownerId, this._locationId, deviceType);
    }
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.removeDevice(deviceType);
  }

  saveCableProtection(): void {
    if (this._projectId && this._ownerId && this._locationId) {
      this.protectivedeviceFacade.applyCombinationChanges(this._projectId, this._ownerId, this._locationId);
    }
  }
}
