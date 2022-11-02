
import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { first, map } from "rxjs/operators";
import { UserSettingsData } from "@hcworkspace/shared/platform/user-settings-model";
import { FieldPath } from "../../../../utils-common/src";
import { UserAppDataViewModel, UserDataModelValue } from "../models/user-app-data-model";
// this is wrapper for applicationSettingsFacade.userAppData$ that allows
// you to read and write settings in a simple way without having to know about other settings
// and not having to create a new UserAppDataViewModel with reasonable initialization
// getSetting("costLibraryItemsAndAssembliesPanel", "show") ---> "assemblies" 
import { StateService } from "../application-services/state.service";

@Injectable({
  providedIn: 'root'
})
export class UserAppSettingManager {
  userAppData: UserAppDataViewModel;

  constructor(private stateService: StateService) {

  }

  public getSettingByKeys(key1: string, key2?: string, key3?: string, key4?: string): Observable<any> {
    if (this.userAppData) {
      let value: any;
      if (!key1)
        value = this.userAppData.value;
      else
        value = FieldPath.getValueFromPropertyPath(this.userAppData.value, FieldPath.makeObjectPath(key1, key2, key3, key4));

      return of(value);
    }

    const loadAndCopy = map((dto: UserSettingsData) => {
      this.userAppData = new UserAppDataViewModel();

      this.userAppData.loadFromDto(dto);

      let value: any;
      if (!key1)
        value = this.userAppData.value;
      else
        value = FieldPath.getValueFromPropertyPath(this.userAppData.value, FieldPath.makeObjectPath(key1, key2, key3, key4));

      return value;
    });

    return loadAndCopy(this.stateService.userSettings$).pipe(first());
  }

  public getSettings(): Observable<UserDataModelValue> {
    return this.getSettingByKeys("");
  }

  public setSettingByKeys(value: any, key1: string, key2?: string, key3?: string, key4?: string): void {
    if (!this.userAppData) {
      // in case we never got the settings, get them now and then save back
      this.getSettings().subscribe(unused => {
        this.setSettingByKeys2(value, key1, key2, key3, key4);
      });
    } else {
      this.setSettingByKeys2(value, key1, key2, key3, key4);
    }
  }

  // this assumes this.userAppData exists!
  private setSettingByKeys2(value: any, key1: string, key2?: string, key3?: string, key4?: string): void {
    //FieldPath.setValueFromPropertyPath(this.userAppData.value, FieldPath.makeObjectPath(key1, key2, key3, key4), value);
    const propertyPath = FieldPath.makeObjectPath(key1, key2, key3, key4);
    this.stateService.updateUserSettings(propertyPath, value);
    //this.stateService.saveUserSettings({ value: this.userAppData.value, id: this.userAppData.id });
  }
}