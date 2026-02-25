import { inject, Injectable, OnDestroy, OnInit, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { noExternalNavRequired, customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { CircuitProtectionDeviceType, DeviceUseCase, DeviceCombinationEntity, NavigationServiceAction } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { setupTransloco } from 'libs/electricaldomain/common/data-access/src/lib/transloco.helper';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { Subscription } from 'rxjs';

@Injectable()
export abstract class ProtectivedeviceSingleBaseComponent implements OnInit, OnDestroy {

    protected _projectId: string | null = null;
    protected _ownerId: string | null = null;
    protected _locationId: string | null = null;

    abstract pdType: CircuitProtectionDeviceType;
    abstract useCase: DeviceUseCase;

    deviceCombinationEntity: DeviceCombinationEntity | undefined;

    isApplyingSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyingSignal;
    isApplyEnabledSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyEnabledSignal;
    isInputEnabledSignal: Signal<boolean> = this.protectivedeviceFacade.inputEnabledSignal; 

    CircuitProtectionDeviceType = CircuitProtectionDeviceType;

    private routeChangesSubscription: Subscription | undefined;
    private noExternalNavRequired: boolean = false;
    private router = inject(Router);

    constructor(
        private route: ActivatedRoute,
        translocoService: TranslocoService,
        private protectivedeviceFacade: ProtectivedeviceFacade,
        private navigationService: ProtectivedeviceSelectorNavigationService,
        private gainsightHelperService: GainsightHelperService,
        private uiConfigReaderService: UiConfigReaderService,
    ) {

        this.noExternalNavRequired = this.router.getCurrentNavigation()?.extras?.state?.[noExternalNavRequired] ?? false;
        let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
        setupTransloco(translocoService, lang);

        protectivedeviceFacade.deviceCombinationEntity$.pipe(takeUntilDestroyed()).subscribe((deviceCombinationEntity) => {
            this.deviceCombinationEntity = deviceCombinationEntity;

            let pdTypeName = CircuitProtectionDeviceType[this.pdType]?.toLowerCase();
            
            this.navigationService.deviceCallerPath = `/pd/${pdTypeName}/${this._projectId}/${this._ownerId}/${this._locationId}`;
        });
        const configKey = this.route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
        if (configKey.length > 0) {
          this.uiConfigReaderService.setClientConfiguration(configKey);
        }

    }

    ngOnInit(): void {
        if (!this._projectId || !this._ownerId || !this._locationId) { return; }
        this.protectivedeviceFacade.handleNavigationAction(this._projectId, this._ownerId, this._locationId);
        this.gainsightHelperService.prepareGainsightWhenAccessModeExternal();
        this.routeChangesSubscription = this.route.params.pipe().subscribe((params: Params) => {
            this.routeChangesHandler(params, this.pdType);
        });
    }

    ngOnDestroy(): void {
        this.routeChangesSubscription?.unsubscribe();
    }

    private routeChangesHandler(params: Params, pdType: CircuitProtectionDeviceType): void {

        if(this.noExternalNavRequired){
            console.log('noExternalNavRequired is true, not handling route changes');
            this.noExternalNavRequired = false;
            return;
        }

        console.log('noExternalNavRequired is false, handling route changes');

        this._projectId = params['projectId'] ?? null;
        this._ownerId = params['ownerId'] ?? null;
        this._locationId = params['locationId'] ?? null;
        if (!this._projectId || !this._ownerId || !this._locationId) { return; }

        this.navigationService.action = NavigationServiceAction.NoAction;
        this.navigationService.deviceCallerPath = `/pd/${CircuitProtectionDeviceType[pdType].toLowerCase()}/${this._projectId}/${this._ownerId}/${this._locationId}`;
        this.protectivedeviceFacade.handleNavigationAction(this._projectId, this._ownerId, this._locationId);
    }

    haveProtectiveDeviceCombo(): boolean {
        return !!this.deviceCombinationEntity && this.navigationService.showPdc(this.deviceCombinationEntity);
    }

    onAddDevice(deviceType: CircuitProtectionDeviceType): void {
        if (this._projectId && this._ownerId && this._locationId) {
            this.protectivedeviceFacade.addDevice(this._projectId, this._ownerId, this._locationId, deviceType);
        }
    }

    onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
        if (this._projectId && this._ownerId && this._locationId) {
            this.protectivedeviceFacade.removeDevice(this._projectId, this._ownerId, this._locationId, deviceType);
        }
    }

    onUpdateIsExemptFromEarthFaultSelectivityChecks(event: { isExempt: boolean; deviceType: CircuitProtectionDeviceType }): void {
        this.protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks(event.isExempt, event.deviceType);
    }

    saveCableProtection(): void {
      if (this._projectId && this._ownerId && this._locationId) {
        this.protectivedeviceFacade.applyCombinationChanges(this._projectId, this._ownerId, this._locationId, CircuitProtectionDeviceType[this.pdType] + ' UI');
      }
    }
}
