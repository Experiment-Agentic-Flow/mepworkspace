import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, Signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { CircuitProtectionDeviceType,  DeviceCombinationEntity,  NavigationServiceAction,} from '../../../../../../common/data-access/src/lib/common.models';
import { Observable, Subscription } from 'rxjs';
import { ProtectionComponent } from '../../../../../../common/components/protection/src/lib/protection/protection.component';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { loader } from '../../transloco.scope';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { noExternalNavRequired } from '../../../../../../common/data-access/src/lib/common.constants';

@Component({
  selector: 'mep-protectivedevice-combination',
  imports: [CommonModule, FormsModule, MatToolbarModule, ProtectionComponent, TranslocoDirective],
  templateUrl: './protectivedevice-combination.component.html',
  styleUrl: './protectivedevice-combination.component.scss',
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

  private noExternalNavRequired: boolean = false;
  private router = inject(Router);
  private routeChangeSubscription: Subscription | undefined;

  constructor(
    private protectivedeviceFacade: ProtectivedeviceFacade,
    private route: ActivatedRoute,
    translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService
  ) {
    this.noExternalNavRequired = this.router.getCurrentNavigation()?.extras?.state?.[noExternalNavRequired] ?? false;
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    this.navigationService.deviceCallerPath = `/pd/combination/${this.projectId}/${this.ownerId}/${this.locationId}`;

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal;
  }

  ngOnInit(): void {
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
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
    this.protectivedeviceFacade.removeDevice(deviceType);
  }
}
