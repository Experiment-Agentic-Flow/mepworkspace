import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConnectionOptions, DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { ActivatedRoute } from '@angular/router';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { Observable } from 'rxjs';
import { ProtectionComponent } from 'electricaldomain/common/components/protection';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-cable-protection',
  standalone: true,
  imports: [CommonModule, FormsModule, ProtectionComponent],
  
  templateUrl: './cable-protection.component.html',
  styleUrl: './cable-protection.component.scss',
})
export class CableProtectionComponent {
  projectId: string;
  ownerId: string;
  locationId: string;
  cableId: string;

  connectionOptions$: Observable<ConnectionOptions | undefined>;
  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined> | undefined;
  
  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.connectionOptions$ = protectivedeviceFacade.connectionOptions$;
    this.projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.parent?.snapshot.paramMap.get('cableId') ?? '';
    this.ownerId = '';
    this.locationId = '';

    this.protectivedeviceFacade.getConnectionOptions(this.projectId, this.cableId);
    
    this.connectionOptions$.subscribe((connectionOptions) => {
      if (connectionOptions) {
        this.ownerId = connectionOptions.ownerId?.toString() ?? '';
        this.locationId = connectionOptions.ownerLocation?.toString() ?? '';

        this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;
        
        this.navigationService.deviceCallerPath = `/cable/${this.projectId}/${this.ownerId}/${this.locationId}`;

        this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
      }
    });
  }

  ngOnInit(): void {
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    return this.navigationService.showPdc(deviceCombinationEntity);
  }
}
