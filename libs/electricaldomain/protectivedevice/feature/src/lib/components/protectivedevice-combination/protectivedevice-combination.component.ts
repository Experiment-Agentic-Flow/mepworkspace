import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { Observable, Subscription } from 'rxjs';
import { ProtectionComponent } from '../../../../../../common/components/protection/src/lib/protection/protection.component';
import { NavigationServiceAction, Ocpd, Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { loader } from '../../transloco.scope';
import { DeviceType, DeviceUseCase, VoltageLevel } from '../../../../../data-access/src/lib/+state/protectivedevice.models';

@Component({
  selector: 'mep-protectivedevice-combination',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatToolbarModule,
    ProtectionComponent,
    TranslocoDirective
  ],
  templateUrl: './protectivedevice-combination.component.html',
  styleUrl: './protectivedevice-combination.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'pd',
      loader: loader,
    }),
  ]
})
export class ProtectivedeviceCombinationComponent implements OnInit {
  subscriptions: Subscription[] = []

  projectId: string;
  ownerId: string;
  locationId: string;

  ocpd$: Observable<Ocpd | null | undefined>;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.ocpd$ = protectivedeviceFacade.ocpd$;
  }

  ngOnInit(): void {
    switch (this.navigationService.action) {
      case NavigationServiceAction.Cancel:
        return;
      case NavigationServiceAction.Select:
        let getDeviceRequest = {
          regulation: Regulation.UkAmendment2,
          id: this.navigationService.deviceDataId!
        }
        this.protectivedeviceFacade.getDevice(getDeviceRequest, this.navigationService.deviceType!, this.navigationService.isAutoRating!, this.navigationService.rating!);
        break;
      default:
        let getCombinationRequest = {
          regulation: Regulation.UkAmendment2,
          projectId: this.projectId,
          ownerId: this.ownerId,
          locationId: this.locationId,
        };
        this.protectivedeviceFacade.getCombination(getCombinationRequest);
    }
  }

  showPdc(ocpd: Ocpd | null | undefined): boolean {
    if (ocpd !== undefined && ocpd !== null &&
      ocpd.isOcpdMandatory !== undefined && ocpd.protectiveDevice !== undefined) {
      return this.navigationService.action === NavigationServiceAction.Select
        ? this.navigationService.selectionDetailsRetrieved
        : true
    }

    return false;
  }

  lvOcpdUseCase(): DeviceUseCase{
    return {
      voltageLevel: VoltageLevel.LowVoltage,
      deviceType: DeviceType.Ocpd
    }
  }
}