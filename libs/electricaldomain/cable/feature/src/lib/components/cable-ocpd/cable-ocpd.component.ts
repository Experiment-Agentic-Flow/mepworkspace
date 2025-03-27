import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output, Signal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';

import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { provideTranslocoScope, TranslocoDirective } from '@ngneat/transloco';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { ProtectionComponent } from 'electricaldomain/common/components/protection';
import { DeviceComponent } from 'libs/electricaldomain/common/components/device/src/lib/device/device.component';
import { CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceType, DeviceUseCase, VoltageLevel } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { filter, Observable, of, Subscription } from 'rxjs';
import { loader } from '../../transloco.scope';
import { toSignal } from '@angular/core/rxjs-interop';

defineCustomElements();

@Component({
  selector: 'mep-cable-ocpd',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, TranslocoDirective, DeviceComponent],
  templateUrl: './cable-ocpd.component.html',
  styleUrl: './cable-ocpd.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ]
})
export class CableOcpdComponent {
  private _projectId: string = '';
  private _cableId: string = '';

  @Input() set projectId(value: string) {
    this._projectId = value;
    console.log("%cthis._projectId: %s", "background:rgb(235, 248, 248); color: green;", this._projectId);
  }

  @Input() set cableId(value: string) {
    this._cableId = value;
    console.log("%cthis._ownerId: %s", "background:rgb(235, 248, 248); color: green;", this._cableId);
  }

  locationId: string | null | undefined;
  ownerId: string | null | undefined;
  isConnectedUpstream: boolean | undefined;

  deviceCombinationEntity: DeviceCombinationEntity | undefined;
  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined>;
  subscriptions: Subscription[] = []

  isApplyingSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyingSignal;  
  isApplyEnabledSignal: Signal<boolean> = signal(true);

  //-----------------------------------------------------------------------------------
  // From Protection.component.ts:

    // @Input({ required: true }) deviceCombinationEntity!: DeviceCombinationEntity;
    // @Output() addDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();
    // @Output() removeDevice: EventEmitter<CircuitProtectionDeviceType> = new EventEmitter<CircuitProtectionDeviceType>();

    CircuitProtectionDeviceType = CircuitProtectionDeviceType;
  
    readonly lvOcpdUseCase: DeviceUseCase = {
      voltageLevel: VoltageLevel.LowVoltage,
      deviceType: DeviceType.Ocpd
    };
  
  //-----------------------------------------------------------------------------------

  constructor(
    private protectivedeviceFacade: ProtectivedeviceFacade, 
    // route: ActivatedRoute,
    private navigationService: ProtectivedeviceSelectorNavigationService, 
    // private saveService: ProtectivedeviceSaveService,
    // private uiConfigReaderService: UiConfigReaderService
  ) {
    // this._projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    // this._cableId = route.parent?.snapshot.paramMap.get('cableId') ?? '';
    this.ownerId = this.navigationService.ownerId;
    this.locationId = this.navigationService.locationId;
    this.isConnectedUpstream = this.navigationService.isConnectedUpstream;

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    navigationService.deviceCallerPath = `/cable/${this._projectId}/${this._cableId}/protection`;
  }

  ngOnInit(): void {
    // if(!this.uiConfigReaderService.getUiConfig('cable.navigation.protection').visible){
    //   return;
    // }
    
    let subscription0$ = this.deviceCombinationEntity$.pipe().subscribe((deviceCombinationEntity) => {
      if (!deviceCombinationEntity) { return; }

      this.deviceCombinationEntity = deviceCombinationEntity;

      const conductorOptions = deviceCombinationEntity.options?.conductor;
      this.ownerId = this.navigationService.ownerId = conductorOptions?.ownerId;
      this.locationId = this.navigationService.locationId = conductorOptions?.locationId;
      this.isConnectedUpstream = this.navigationService.isConnectedUpstream = conductorOptions?.isConnectedUpstream;
    });
    this.subscriptions.push(subscription0$);

    // let subscription1$ = this.saveService.saveProtectionEvent.subscribe(() => this.saveCableProtection() );
    // this.subscriptions.push(subscription1$);

    if (this.ownerId && this.locationId) {
      this.protectivedeviceFacade.handleNavigationAction(this._projectId, this.ownerId, this.locationId);
    }
    else {
      this.protectivedeviceFacade.getCombinationOptionsForConductor(this._projectId, this._cableId);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    if (!this.ownerId || !this.locationId || this.isConnectedUpstream === undefined) {
      return false;
    }

    return this.isConnectedUpstream && this.navigationService.showPdc(deviceCombinationEntity);
  }

  showCableNotConnectedUpstreamWarning(): boolean {
    return !this.isConnectedUpstream;
  }

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    if (this.ownerId && this.locationId) {
      this.protectivedeviceFacade.addDevice(this._projectId, this.ownerId, this.locationId, deviceType);
    }
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.removeDevice(deviceType);
  }

  saveCableProtection(): void {
    if (!this.ownerId || !this.locationId) { return; }
    this.protectivedeviceFacade.applyCombinationChanges(this._projectId, this.ownerId, this.locationId);
  }
}
