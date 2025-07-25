import { CommonModule } from '@angular/common';
import { Component, OnInit, Signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { CircuitProtectionDeviceType, DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { ProtectionComponent } from '../../../../../../common/components/protection/src/lib/protection/protection.component';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { loader } from '../../transloco.scope';

@Component({
    selector: 'mep-protectivedevice-combination',
    imports: [CommonModule,
        FormsModule,
        MatToolbarModule,
        ProtectionComponent,
        TranslocoDirective
    ],
    templateUrl: './protectivedevice-combination.component.html',
    styleUrl: './protectivedevice-combination.component.scss',
    providers: [
        provideTranslocoScope({
            scope: 'pd',
            loader: loader,
        }),
    ]
})
export class ProtectivedeviceCombinationComponent implements OnInit {
  projectId: string;
  ownerId: string;
  locationId: string;

  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined>;

  isInputEnabledSignal: Signal<boolean>; 

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    this.navigationService.deviceCallerPath = `/pd/combination/${this.projectId}/${this.ownerId}/${this.locationId}`;

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal
  }

  ngOnInit(): void {
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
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