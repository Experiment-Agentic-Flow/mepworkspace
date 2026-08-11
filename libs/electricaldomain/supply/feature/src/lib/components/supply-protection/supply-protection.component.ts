import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { ProtectionComponent } from 'libs/electricaldomain/common/components/protection/src/lib/protection/protection.component';
import {
  CircuitProtectionDeviceType,
  DeviceCombinationEntity,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'mep-supply-protection',
  templateUrl: './supply-protection.component.html',
  styleUrl: './supply-protection.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, ProtectionComponent, UiconfigDirective],
})
export class SupplyProtectionComponent implements OnInit, OnDestroy {
  projectId: string;
  supplyId: string;
  locationId: string;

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
    this.supplyId = route.parent?.snapshot.paramMap.get('supplyId') ?? '';
    this.locationId = 'OUTPUT';

    navigationService.deviceCallerPath = `/supply/${this.projectId}/${this.supplyId}/protection`;

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal;
  }

  ngOnInit(): void {
    if (!this.uiConfigReaderService.getUiConfig('supply.navigation.protection').visible) {
      return;
    }
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.supplyId, this.locationId);

    let subscription0$ = this.saveService.saveProtectionEvent.subscribe(() => {
      this.saveSupplyProtection();
    });
    this.subscriptions.push(subscription0$);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    return this.navigationService.showPdc(deviceCombinationEntity);
  }

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.addDevice(this.projectId, this.supplyId, this.locationId, deviceType);
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.removeDevice(this.projectId, this.supplyId, this.locationId, deviceType);
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(event: {
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }): void {
    this.protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks(event.isExempt, event.deviceType);
  }

  saveSupplyProtection(): void {
    this.protectivedeviceFacade.applyCombinationChanges(this.projectId, this.supplyId, this.locationId);
  }
}
