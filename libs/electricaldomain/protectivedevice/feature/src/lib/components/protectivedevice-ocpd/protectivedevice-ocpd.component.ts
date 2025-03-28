import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, Input, Output, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';

import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { ProtectionComponent } from 'electricaldomain/common/components/protection';
import { DeviceComponent } from 'libs/electricaldomain/common/components/device/src/lib/device/device.component';
import { CircuitProtectionDeviceType, DeviceCombinationConductorOptions, DeviceCombinationEntity, DeviceType, DeviceUseCase, NavigationServiceAction, VoltageLevel } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { filter, Observable, of, Subscription } from 'rxjs';
import { loader } from '../../transloco.scope';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';

defineCustomElements();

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
  private _conductorId: string | null = null;
  private isConnectedUpstream: boolean = false;

  @Input() set projectId(value: string | null | undefined) {
    this._projectId = value ?? null;
    console.log("%cthis._projectId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }

  @Input() set conductorId(value: string | null | undefined) {
    this._conductorId = value ?? null;
    console.log("%cthis._conductorId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }
  get conductorId(): string | null {
    return this._conductorId;
  }

  @Input() set ownerId(value: string | null | undefined) {
    this._ownerId = value ?? null;
    console.log("%cthis._ownerId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }
  get ownerId(): string | null {
    return this._ownerId;
  }

  @Input() set locationId(value: string | null | undefined) {
    this._locationId = value ?? null;
    console.log("%cthis._locationId: %s", "background:rgb(235, 248, 248); color: green;", value);
  }
  get locationId(): string | null {
    return this._locationId;
  }

  deviceCombinationEntity: DeviceCombinationEntity | undefined;
  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined>;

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
    route: ActivatedRoute, 
    translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService, 
    // private saveService: ProtectivedeviceSaveService,
    // private uiConfigReaderService: UiConfigReaderService
  ) {
    // this._projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    // this._cableId = route.parent?.snapshot.paramMap.get('cableId') ?? '';
    // this._ownerId = this.navigationService.ownerId;
    // this._locationId = this.navigationService.locationId;
    this.isConnectedUpstream = this.navigationService.isConnectedUpstream ?? false;

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.deviceCombinationEntity$.pipe(takeUntilDestroyed()).subscribe((deviceCombinationEntity) => {

      if (!deviceCombinationEntity) { return; }

      this.deviceCombinationEntity = deviceCombinationEntity;

      if (this._conductorId) {
        this.conductorOptions = deviceCombinationEntity.options?.conductor ?? null;

        if (!this.conductorOptions) { return; }

        this._ownerId = (this.navigationService.ownerId = this.conductorOptions.ownerId) ?? null;

        this._locationId = (this.navigationService.locationId = this.conductorOptions.locationId) ?? null;

        this.isConnectedUpstream = (this.navigationService.isConnectedUpstream = this.conductorOptions.isConnectedUpstream) ?? false;

      // pd/ocpd/:projectId/:ownerId/:locationId
      this.navigationService.deviceCallerPath = `/pd/ocpd/${this._projectId}/${this._ownerId}/${this._locationId}`;

        // console.log("%cdeviceCombinationEntity: %o", "background:rgb(235, 248, 248); color: green;", deviceCombinationEntity);
      }
    });
  }

  private conductorOptions: DeviceCombinationConductorOptions | null = null;

  ngOnInit(): void {
    // if(!this.uiConfigReaderService.getUiConfig('cable.navigation.protection').visible){
    //   return;
    // }
    
    // let subscription1$ = this.saveService.saveProtectionEvent.subscribe(() => this.saveCableProtection() );
    // this.subscriptions.push(subscription1$);

    if (this._projectId && this._ownerId && this._locationId) {

      if (this.navigationService.action === NavigationServiceAction.Select) {
        
        this.protectivedeviceFacade.handleNavigationAction(this._projectId, this._ownerId, this._locationId);
      }
      else {
        this.protectivedeviceFacade.getCombinationOptions(this._projectId, this._ownerId, this._locationId);
      }
    }
    else if (this._projectId && this._conductorId) {

      this.protectivedeviceFacade.getCombinationOptionsForConductor(this._projectId, this._conductorId);
    }
  }

  showProtectiveDevice(): boolean {

    // console.log("%cone1: %s", "background:rgb(235, 248, 248); color: green;", this._projectId);
    // console.log("%cone2: %s", "background:rgb(235, 248, 248); color: green;", this._ownerId);
    // console.log("%cone3: %s", "background:rgb(235, 248, 248); color: green;", this._locationId);
    // console.log("%ctwo: %s", "background:rgb(235, 248, 248); color: green;", this.navigationService.showPdc(this.deviceCombinationEntity));

    return !!this._projectId && !!this._ownerId && !!this._locationId && this.navigationService.showPdc(this.deviceCombinationEntity);
  }

  showCableNotConnectedUpstreamWarning(): boolean {
    return (!!this.conductorOptions && !this.isConnectedUpstream);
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
