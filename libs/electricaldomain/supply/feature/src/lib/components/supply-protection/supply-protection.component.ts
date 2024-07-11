import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectionComponent } from 'libs/electricaldomain/common/components/protection/src/lib/protection/protection.component';
import { Ocpd, ProtectiveDevice } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { Observable, combineLatest } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-supply-protection',
  templateUrl: './supply-protection.component.html',
  styleUrl: './supply-protection.component.scss',
  standalone: true,
  imports: [CommonModule, FormsModule, ProtectionComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SupplyProtectionComponent implements OnInit {
  projectId: string;
  supplyId: string;
  locationId: string;

  protections$: Observable<{
    ocpd: Ocpd | null | undefined;
    rcd: ProtectiveDevice | null | undefined;
  }>;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute,
    navigationService: ProtectivedeviceSelectorNavigationService) {
    this.projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    this.supplyId = route.parent?.snapshot.paramMap.get('supplyId') ?? '';
    this.locationId = 'output';

    navigationService.deviceCallerPath = `/supply/${this.projectId}/${this.supplyId}/protection`;

    this.protections$ = combineLatest({
      ocpd: protectivedeviceFacade.ocpd$,
      rcd: protectivedeviceFacade.rcd$
    });
  }

  ngOnInit(): void {
    this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.supplyId, this.locationId);
  }

  showPdc(ocpd: Ocpd | null | undefined, rcd: ProtectiveDevice | undefined): boolean {
    return this.protectivedeviceFacade.showPdc(ocpd, rcd);
  }
}