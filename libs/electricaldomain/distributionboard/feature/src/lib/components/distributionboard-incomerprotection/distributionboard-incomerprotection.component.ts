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
  selector: 'mep-distributionboard-incomerprotection',
  templateUrl: './distributionboard-incomerprotection.component.html',
  styleUrls: ['./distributionboard-incomerprotection.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, UiconfigDirective, ProtectionComponent],
})
export class DistributionBoardIncomerProtectionComponent implements OnInit, OnDestroy {
  projectId: string;
  dbId: string;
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
    this.dbId = route.parent?.snapshot.paramMap.get('dbId') ?? '';
    this.locationId = 'INPUT';

    navigationService.deviceCallerPath = `/db/${this.projectId}/${this.dbId}/incomerprotection`;

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal;
  }

  ngOnInit(): void {
    if (!this.uiConfigReaderService.getUiConfig('distributionboard.navigation.protection').visible) {
      return;
    }

    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.dbId, this.locationId);

    let subscription0$ = this.saveService.saveProtectionEvent.subscribe(() => {
      this.saveDbIncomerProtection();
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
    this.protectivedeviceFacade.addDevice(this.projectId, this.dbId, this.locationId, deviceType);
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.removeDevice(this.projectId, this.dbId, this.locationId, deviceType);
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(event: {
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }): void {
    this.protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks(event.isExempt, event.deviceType);
  }

  saveDbIncomerProtection(): void {
    this.protectivedeviceFacade.applyCombinationChanges(this.projectId, this.dbId, this.locationId);
  }
}
