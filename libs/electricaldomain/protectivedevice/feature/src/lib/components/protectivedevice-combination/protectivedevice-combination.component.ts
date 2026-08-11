import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  OnDestroy,
  OnInit,
  Signal,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, Router } from '@angular/router';
import {
  applyCombinationChanges,
  ProtectivedeviceEntity,
  ProtectivedeviceFacade,
} from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { loader } from '../../transloco.scope';
import {
  noExternalNavRequired,
  customerConfigRoute,
} from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import {
  DeviceCombinationEntity,
  NavigationServiceAction,
  CircuitProtectionDeviceType,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { setupTransloco } from 'libs/electricaldomain/common/data-access/src/lib/transloco.helper';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { ProtectionComponent } from 'libs/electricaldomain/common/components/protection/src/lib/protection/protection.component';

@Component({
  selector: 'mep-protectivedevice-combination',
  imports: [CommonModule, FormsModule, MatToolbarModule, ProtectionComponent, TranslocoDirective],
  templateUrl: './protectivedevice-combination.component.html',
  styleUrl: './protectivedevice-combination.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'pd',
      loader: loader,
    }),
  ],
})
export class ProtectivedeviceCombinationComponent implements OnInit, OnDestroy {
  projectId: string;
  ownerId: string;
  locationId: string;

  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined>;

  isInputEnabledSignal: Signal<boolean>;
  isApplyEnabledSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyEnabledSignal;
  isApplyingSignal: Signal<boolean> = this.protectivedeviceFacade.isApplyingSignal;

  private noExternalNavRequired: boolean = false;
  private router = inject(Router);
  private routeChangeSubscription: Subscription | undefined;

  constructor(
    private protectivedeviceFacade: ProtectivedeviceFacade,
    private route: ActivatedRoute,
    translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService,
    private readonly store: Store<ProtectivedeviceEntity>,
    private gainsightHelperService: GainsightHelperService,
    private uiConfigReaderService: UiConfigReaderService
  ) {
    this.noExternalNavRequired = this.router.currentNavigation()?.extras?.state?.[noExternalNavRequired] ?? false;
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    this.navigationService.deviceCallerPath = `/pd/combination/${this.projectId}/${this.ownerId}/${this.locationId}`;

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal;
    const configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? '';
    if (configKey.length > 0) {
      this.uiConfigReaderService.setClientConfiguration(configKey);
    }
  }

  ngOnInit(): void {
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
    this.gainsightHelperService.prepareGainsightWhenAccessModeExternal();
    this.routeChangeSubscription = this.route.params.subscribe((params: Params) => {
      this.routeChangesHandler(params);
    });
  }

  ngOnDestroy(): void {
    if (this.routeChangeSubscription) {
      this.routeChangeSubscription.unsubscribe();
    }
  }

  private routeChangesHandler(params: Params): void {
    if (this.noExternalNavRequired) {
      console.log('noExternalNavRequired is true, not handling route changes');
      this.noExternalNavRequired = false;
      return;
    }

    this.projectId = params['projectId'] ?? '';
    this.ownerId = params['ownerId'] ?? '';
    this.locationId = params['locationId'] ?? '';
    this.navigationService.deviceCallerPath = `/pd/combination/${this.projectId}/${this.ownerId}/${this.locationId}`;
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
    this.navigationService.action = NavigationServiceAction.NoAction;
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    return this.navigationService.showPdc(deviceCombinationEntity);
  }

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.addDevice(this.projectId, this.ownerId, this.locationId, deviceType);
  }

  onRemoveDevice(deviceType: CircuitProtectionDeviceType): void {
    this.protectivedeviceFacade.removeDevice(this.projectId, this.ownerId, this.locationId, deviceType);
  }

  onUpdateIsExemptFromEarthFaultSelectivityChecks(event: {
    isExempt: boolean;
    deviceType: CircuitProtectionDeviceType;
  }): void {
    this.protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks(event.isExempt, event.deviceType);
  }

  saveProtectionDevice(projectId: string, protectiveDeviceId: string, locationId: string): void {
    this.store.dispatch(
      applyCombinationChanges({
        projectId: projectId,
        ownerId: protectiveDeviceId,
        locationId: locationId,
        triggeredFrom: 'Triggered from protective device combination UI',
      })
    );
  }
}
