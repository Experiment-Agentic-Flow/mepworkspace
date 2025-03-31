import { Injectable, OnInit, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';

import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { CircuitProtectionDeviceType, DeviceCombinationEntity, DeviceUseCase, NavigationServiceAction } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { setupTransloco } from '../../../../../common/data-access/src/lib/transloco.helper';

@Injectable()
export abstract class ProtectivedeviceSingleBaseComponent implements OnInit {

    protected _projectId: string | null = null;
    protected _ownerId: string | null = null;
    protected _locationId: string | null = null;

    abstract pdType: CircuitProtectionDeviceType;
    abstract useCase: DeviceUseCase;

    deviceCombinationEntity: DeviceCombinationEntity | undefined;

    isApplyingSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyingSignal;
    isApplyEnabledSignal: Signal<boolean> = signal(true); // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

    CircuitProtectionDeviceType = CircuitProtectionDeviceType;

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

            let pdTypeName = CircuitProtectionDeviceType[this.pdType].toLowerCase();

            this.navigationService.deviceCallerPath = `/pd/${pdTypeName}/${this._projectId}/${this._ownerId}/${this._locationId}`;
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
