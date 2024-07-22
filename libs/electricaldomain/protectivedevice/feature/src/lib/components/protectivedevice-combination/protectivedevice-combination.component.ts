import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Observable, combineLatest } from 'rxjs';
import { ProtectionComponent } from '../../../../../../common/components/protection/src/lib/protection/protection.component';
import { Ocpd, ProtectiveDevice } from '../../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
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

  protections$: Observable<{
    ocpd: Ocpd | null | undefined;
    rcd: ProtectiveDevice | null | undefined;
    afdd: ProtectiveDevice | null | undefined;
  }>;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.ownerId = route.snapshot.paramMap.get('ownerId') ?? '';
    this.locationId = route.snapshot.paramMap.get('locationId') ?? '';

    this.navigationService.deviceCallerPath = `/pd/combination/${this.projectId}/${this.ownerId}/${this.locationId}`;

    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.protections$ = combineLatest({
      ocpd: protectivedeviceFacade.ocpd$,
      rcd: protectivedeviceFacade.rcd$,
      afdd: protectivedeviceFacade.afdd$
    });
  }

  ngOnInit(): void {
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
  }

  showPdc(ocpd: Ocpd | null | undefined, rcd: ProtectiveDevice | undefined, afdd: ProtectiveDevice | undefined): boolean {
    return this.navigationService.showPdc(ocpd, rcd, afdd);
  }
}