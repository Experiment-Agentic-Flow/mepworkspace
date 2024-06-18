import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { Subscription } from 'rxjs';
import { ProtectionComponent } from '../../../../../../common/components/protection/src/lib/protection/protection.component';
import { Ocpd, Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { loader } from '../../transloco.scope';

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
export class ProtectivedeviceCombinationComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = []

  projectId: string;
  ownerId: string;
  locationId: string;

  ocpd: Ocpd | null | undefined;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    let lang = route.snapshot.queryParamMap.get('lang') ?? 'en';
    setupTransloco(translocoService, lang);

    this.initialize();
  }

  ngOnInit(): void {
    if (this.navigationService.cancelWasChosen) {
      return;
    }

    if (this.navigationService.selectWasChosen) {
      this.navigationService.selectionDetailsRetrieved = false;
      
      let getDeviceRequest = {
        regulation: Regulation.UkAmendment2,
        id: this.navigationService.deviceDataId!
      }
      this.protectivedeviceFacade.getDevice(getDeviceRequest);
    }
    else {
      let getCombinationRequest = {
        regulation: Regulation.UkAmendment2,
        projectId: this.projectId,
        ownerId: this.ownerId,
        locationId: this.locationId,
      };
      this.protectivedeviceFacade.getCombination(getCombinationRequest);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initialize(): void {
    let subscription1$ = this.protectivedeviceFacade.getCombinationResponse$.pipe().subscribe(getCombinationResponse => {
      if (getCombinationResponse !== null && getCombinationResponse !== undefined &&
        getCombinationResponse.ocpd !== undefined && getCombinationResponse.ocpd !== null &&
        getCombinationResponse.ocpd.isOcpdMandatory !== undefined &&
        getCombinationResponse.ocpd.protectiveDevice !== undefined) {
        this.ocpd = getCombinationResponse.ocpd;
      }
    });

    let subscription2$ = this.protectivedeviceFacade.getDeviceResponse$.pipe().subscribe(getDeviceResponse => {
      if (getDeviceResponse !== null && getDeviceResponse !== undefined) {
        this.navigationService.selectionDetailsRetrieved = true;
        if (this.navigationService.selectionWasMadeForOcpd() &&
          this.ocpd !== null && this.ocpd !== undefined &&
          this.ocpd.protectiveDevice !== null && this.ocpd.protectiveDevice !== undefined) {

          if (this.ocpd.protectiveDevice.protectiveDeviceType !== null && this.ocpd.protectiveDevice.protectiveDeviceType !== undefined &&
            this.navigationService.deviceDataId !== null && this.navigationService.deviceDataId !== undefined &&
            this.navigationService.deviceDataId.manufacturer !== null && this.navigationService.deviceDataId.family !== null &&
            this.navigationService.deviceDataId.type !== null && this.navigationService.deviceDataId.protection !== null) {
            this.ocpd.protectiveDevice.protectiveDeviceType.pdKey = {
              manufacturer: this.navigationService.deviceDataId.manufacturer,
              family: this.navigationService.deviceDataId.family,
              type: this.navigationService.deviceDataId.type,
              protection: this.navigationService.deviceDataId.protection
            }
          }

          this.ocpd.protectiveDevice.manufacturer = getDeviceResponse.manufacturer;
          this.ocpd.protectiveDevice.family = getDeviceResponse.family;
          this.ocpd.protectiveDevice.type = getDeviceResponse.type;
          this.ocpd.protectiveDevice.protection = getDeviceResponse.protection;

          this.ocpd.protectiveDevice.isAutoRating = this.navigationService.isAutoRating!;
          this.ocpd.protectiveDevice.rating = this.navigationService.rating!;
        }
      }
    });

    this.subscriptions.push(subscription1$);
    this.subscriptions.push(subscription2$);
  }

  showPdc(): boolean {
    if (this.ocpd !== undefined && this.ocpd !== null &&
      this.ocpd.isOcpdMandatory !== undefined && this.ocpd.protectiveDevice !== undefined) {
      return this.navigationService.selectWasChosen
        ? this.navigationService.selectionDetailsRetrieved
        : true
    }

    return false;
  }
}