import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { ProtectionComponent } from '../../../../../../common/components/protection/src/lib/protection/protection.component';
import { Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { GetCombinationResponse } from '../../../../../data-access/src/lib/+state/protectivedevice.models';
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
export class ProtectivedeviceCombinationComponent implements OnInit {
  projectId: string;
  ownerId: string;
  locationId: string;

  language: string;
  getCombinationResponse: Observable<GetCombinationResponse | undefined>;
  isOcpdAdded: boolean;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, public translocoService: TranslocoService) {
    this.language = route.snapshot.queryParamMap.get('lang') ?? 'en';
    setupTransloco(translocoService, this.language);

    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    this.getCombinationResponse = protectivedeviceFacade.getCombinationResponse$;
    this.isOcpdAdded = false;
  }

  ngOnInit(): void {
    let getCombinationRequest = {
      regulation: Regulation.UkAmendment2,
      projectId: this.projectId,
      ownerId: this.ownerId,
      locationId: this.locationId,
    };
    this.protectivedeviceFacade.getCombination(getCombinationRequest);
  }

  showPdc(getCombinationResponse: GetCombinationResponse | null | undefined): boolean {
    return getCombinationResponse !== undefined && getCombinationResponse !== null &&
      getCombinationResponse.ocpd !== undefined && getCombinationResponse.ocpd !== null &&
      getCombinationResponse.ocpd.isOcpdMandatory !== undefined &&
      getCombinationResponse.ocpd.protectiveDevice !== undefined;
  }
}
