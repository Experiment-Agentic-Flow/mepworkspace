import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/shared/estimates/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedEstimatesStateService extends StateService {
  userSettings$: Observable<any>;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade,
    private annotationsFacade: AnnotationsFacade
  ) {
    super();
    this.userSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$;
  }

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings?.value as UserSettingsData);
  }

  public clearSelectedAnnotationGroup() {
    this.annotationsFacade.clearSelectedAnnotations();
  }

  public unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }

  public linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }
}
