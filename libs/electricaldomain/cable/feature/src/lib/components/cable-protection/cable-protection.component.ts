import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CircuitProtectionDeviceType, DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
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
  cableId: string;
  ownerId: string | undefined;
  locationId: string | undefined;
  deviceCombinationEntity$: Observable<DeviceCombinationEntity | undefined> | undefined;
  
  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    this.projectId = route.parent?.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.parent?.snapshot.paramMap.get('cableId') ?? '';

    this.deviceCombinationEntity$ = protectivedeviceFacade.deviceCombinationEntity$;

    navigationService.deviceCallerPath = `/cable/${this.projectId}/${this.cableId}/protection`;
  }

  ngOnInit(): void {
    this.deviceCombinationEntity$?.subscribe((deviceCombinationEntity) => {
      if(deviceCombinationEntity){
        this.ownerId = deviceCombinationEntity.options?.ownerId ?? '';
        this.locationId = deviceCombinationEntity.options?.locationId ?? '';  
      }
    });

    if(this.ownerId && this.locationId){
      this.protectivedeviceFacade.handleNavigationAction(this.projectId, this.ownerId, this.locationId);
    }
    else {
      // todo: find a way to move this inside the handleNavigationAction method instead of here
      this.protectivedeviceFacade.getCombinationOptionsForCable(this.projectId, this.cableId);
    }
  }

  showPdc(deviceCombinationEntity: DeviceCombinationEntity | undefined): boolean {
    return this.navigationService.showPdc(deviceCombinationEntity);
  }

  onAddDevice(deviceType: CircuitProtectionDeviceType): void {
    if(this.ownerId && this.locationId){
      this.protectivedeviceFacade.addDevice(this.projectId, this.ownerId, this.locationId, deviceType);
    }
  }
}