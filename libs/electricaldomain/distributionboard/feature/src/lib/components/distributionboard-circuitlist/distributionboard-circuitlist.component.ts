import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { getDeviceName } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { DeviceCombinationEntityByLocationId, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DistributionBoardFacade } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.facade';
import { Circuit } from 'libs/electricaldomain/distributionboard/data-access/src/lib/+state/distributionboard.models';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-db-circuitlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './distributionboard-circuitlist.component.html',
  styleUrls: ['./distributionboard-circuitlist.component.scss'],
})
export class DistributionboardCircuitlistComponent implements OnInit {
  SpecificPhase = SpecificPhase;

  projectId: string;
  dbId: string;

  circuits$: Observable<Circuit[] | undefined>;
  deviceByLocationId$: Observable<DeviceCombinationEntityByLocationId | undefined>;

  constructor(distributionBoardFacade: DistributionBoardFacade, private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute) {
    this.circuits$ = distributionBoardFacade.circuits$;
    this.deviceByLocationId$ = protectivedeviceFacade.getBulkCombinationOptionsResponse$;

    this.projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    this.dbId = route.parent?.snapshot.paramMap.get('dbId') ?? '';
  }

  ngOnInit(): void {
    this.protectivedeviceFacade.getBulkCombinationOptions(this.projectId, this.dbId);
  }

  showCircuits(circuits: Circuit[] | undefined, deviceByLocationId: DeviceCombinationEntityByLocationId | undefined): boolean {
    return circuits !== undefined && deviceByLocationId !== undefined;
  }

  getDevicesName(deviceByLocationId: DeviceCombinationEntityByLocationId, locationId: string | null): string {
    if (locationId === undefined || locationId === null) {
      return "";
    }

    const deviceCombinationEntity = deviceByLocationId[locationId];
    if (!deviceCombinationEntity) {
      return "";
    }

    let devicesName = ""

    const ocpd = deviceCombinationEntity.currentState?.ocpd;
    if (ocpd) {
      devicesName = "OCPD: " + getDeviceName(ocpd, "Auto");
    }

    const rcd = deviceCombinationEntity.currentState?.rcd;
    if (rcd) {
      if (devicesName !== "") {
        devicesName += "\n";
      }

      devicesName += "RCD: " + getDeviceName(rcd, "Auto");
    }

    const afdd = deviceCombinationEntity.currentState?.afdd;
    if (afdd) {
      if (devicesName !== "") {
        devicesName += "\n";
      }

      devicesName += "AFDD: " + getDeviceName(afdd, "Auto");
    }

    return devicesName;
  }
}