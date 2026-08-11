import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { getDeviceName } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import {
  DeviceCombinationEntityByLocationId,
  SpecificPhase,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Circuit } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { UiconfigDirective } from 'electricaldomain-common-directives';

@Component({
  selector: 'mep-db-circuitlist',
  imports: [CommonModule, TranslocoDirective, UiconfigDirective],
  templateUrl: './distributionboard-circuitlist.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./distributionboard-circuitlist.component.scss'],
})
export class DistributionboardCircuitlistComponent implements OnInit {
  SpecificPhase = SpecificPhase;

  projectId: string;
  dbId: string;

  circuits$: Observable<Circuit[] | undefined>;
  deviceByLocationId$: Observable<DeviceCombinationEntityByLocationId | undefined>;

  constructor(
    distributionBoardFacade: DistributionBoardFacade,
    private protectivedeviceFacade: ProtectivedeviceFacade,
    route: ActivatedRoute,
    private navigationService: ProtectivedeviceSelectorNavigationService,
    private translocoService: TranslocoService
  ) {
    this.circuits$ = distributionBoardFacade.circuits$;
    this.deviceByLocationId$ = protectivedeviceFacade.getBulkCombinationOptionsResponse$;

    this.projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    this.dbId = route.parent?.snapshot.paramMap.get('dbId') ?? '';
  }

  ngOnInit(): void {
    if (!this.navigationService.getBulkCombinationOptionsHasBeenCalled) {
      this.protectivedeviceFacade.getBulkCombinationOptions(this.projectId, this.dbId, this.navigationService.action);
    }
  }

  getDevicesName(
    deviceByLocationId: DeviceCombinationEntityByLocationId,
    locationId: string | null | undefined
  ): DeviceNamePart[] {
    if (locationId === undefined || locationId === null) {
      return [];
    }

    const deviceCombinationEntity = deviceByLocationId[locationId];
    if (!deviceCombinationEntity) {
      return [];
    }

    const devicesName: DeviceNamePart[] = [];

    const ocpd = deviceCombinationEntity.currentState?.ocpd;
    if (ocpd) {
      devicesName.push({
        text: `${this.translocoService.translate('common.protection.overcurrentProtectiveDevice')}: `,
        isBold: true,
      });
      devicesName.push({
        text: getDeviceName(
          ocpd,
          this.translocoService.translate('common.device.auto'),
          deviceCombinationEntity.options?.ocpd?.calculatedNominalRating
        ),
        isBold: false,
      });
    }

    const rcd = deviceCombinationEntity.currentState?.rcd;
    if (rcd) {
      if (devicesName.length > 0) {
        devicesName.push({ text: '\n', isBold: false });
      }
      devicesName.push({
        text: `${this.translocoService.translate('common.protection.residualCurrentDevice')}: `,
        isBold: true,
      });
      devicesName.push({
        text: getDeviceName(
          rcd,
          this.translocoService.translate('common.device.auto'),
          deviceCombinationEntity.options?.rcdOptions?.calculatedNominalRating
        ),
        isBold: false,
      });
    }

    const afdd = deviceCombinationEntity.currentState?.afdd;
    if (afdd) {
      if (devicesName.length > 0) {
        devicesName.push({ text: '\n', isBold: false });
      }
      devicesName.push({
        text: `${this.translocoService.translate('common.protection.arcFaultDetectionDevice')}: `,
        isBold: true,
      });
      devicesName.push({
        text: getDeviceName(
          afdd,
          this.translocoService.translate('common.device.auto'),
          deviceCombinationEntity.options?.afddOptions?.calculatedNominalRating
        ),
        isBold: false,
      });
    }

    return devicesName;
  }

  getPhaseDisplayName(circuit: Circuit): string {
    if (circuit.isThreePhase) {
      return this.translocoService.translate('distributionboard.circuitList.l123');
    }

    switch (circuit.specificPhase) {
      case SpecificPhase.SingleA:
        return this.translocoService.translate('distributionboard.circuitList.l1');
      case SpecificPhase.SingleB:
        return this.translocoService.translate('distributionboard.circuitList.l2');
      case SpecificPhase.SingleC:
        return this.translocoService.translate('distributionboard.circuitList.l3');
      default:
        return '';
    }
  }
}

export interface DeviceNamePart {
  text: string;
  isBold: boolean;
}
