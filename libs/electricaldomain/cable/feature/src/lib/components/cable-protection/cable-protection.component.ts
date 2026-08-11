import { CommonModule } from '@angular/common';
import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { ProtectionComponent } from 'electricaldomain/common/components/protection';
import {
  CircuitProtectionDeviceType,
  DeviceCombinationEntity,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { filter, Observable, Subscription } from 'rxjs';

@Component({
  selector: 'mep-cable-protection',
  imports: [CommonModule, FormsModule, ProtectionComponent, TranslocoDirective, UiconfigDirective],
  templateUrl: './cable-protection.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './cable-protection.component.scss',
})
export class CableProtectionComponent {
  projectId: string;
  cableId: string;
  ownerId: string | null | undefined;
  locationId: string | null | undefined;
  isConnectedUpstream: boolean | undefined;

  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined>;
  subscriptions: Subscription[] = [];
  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private protectivedeviceFacade: ProtectivedeviceFacade,
    route: ActivatedRoute,
    private navigationService: ProtectivedeviceSelectorNavigationService,
    private saveService: ProtectivedeviceSaveService,
    private uiConfigReaderService: UiConfigReaderService
  ) {
    this.projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.parent?.snapshot.paramMap.get('cableId') ?? '';
    this.ownerId = this.navigationService.ownerId;
    this.locationId = this.navigationService.locationId;
    this.isConnectedUpstream = this.navigationService.isConnectedUpstream;
    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal;

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    navigationService.deviceCallerPath = `/cable/${this.projectId}/${this.cableId}/protection`;
  }

  ngOnInit(): void {
    if (!this.uiConfigReaderService.getUiConfig('cable.navigation.protection').visible) {
      return;
    }

    let subscription0$ = this.deviceCombinationEntity$
      .pipe(
        filter((deviceCombinationEntity) => {
          const conductorOptions = deviceCombinationEntity?.options?.conductor;
          return conductorOptions !== undefined && conductorOptions !== null;
        })
      )
      .subscribe((deviceCombinationEntity) => {
        const conductorOptions = deviceCombinationEntity?.options?.conductor;
        this.ownerId = this.navigationService.ownerId = conductorOptions?.ownerId;
        this.locationId = this.navigationService.locationId = conductorOptions?.locationId;
        this.isConnectedUpstream = this.navigationService.isConnectedUpstream = conductorOptions?.isConnectedUpstream;
      });
    this.subscriptions.push(subscription0$);

    let subscription1$ = this.saveService.saveProtectionEvent.subscribe(() => {
      this.saveCableProtection();
    });
    this.subscriptions.push(subscription1$);

    if (this.ownerId && this.locationId) {
      this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
    } else {
      this.protectivedeviceFacade.getCombinationOptionsForConductor(this.projectId, this.cableId);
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
      this.protectivedeviceFacade.addDevice(this.projectId, this.ownerId, this.locationId, deviceType);
    }
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    if (this.ownerId && this.locationId) {
      this.protectivedeviceFacade.removeDevice(this.projectId, this.ownerId, this.locationId, deviceType);
    }
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(event: {
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }): void {
    this.protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks(event.isExempt, event.deviceType);
  }

  saveCableProtection(): void {
    if (this.ownerId && this.locationId) {
      this.protectivedeviceFacade.applyCombinationChanges(this.projectId, this.ownerId, this.locationId);
    }
  }
}
