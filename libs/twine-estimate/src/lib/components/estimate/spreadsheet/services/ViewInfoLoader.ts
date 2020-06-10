import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
//OTM import { ViewInfoDto } from "common/dto/ViewInfo";
import { Observable, Subject } from "rxjs";
//OTM import { ViewInfoServiceClient } from "../../serviceClients/ViewInfoServiceClient";
import { UserAppDataViewModel } from "@hcworkspace/twine-persist";
import { ViewInfo, ViewInfoType, ViewInfoKeys, ViewSettingsDto, ViewColumnInfo } from "../view/ViewInfo";
import { DefaultTwineViews } from "../view/DefaultTwineViews";
import { TranslocoService } from "@ngneat/transloco";
import { ApplicationSettingsFacade } from "@hcworkspace/application-settings";
import { UserAppDataViewModel, EstimateTakeOffItemsPickWindow } from "libs/twine-estimate/src/lib/models/user-app-data-model";

// a fair bit of this might change as we figure out how viewInfos will be managed, but this
// is a basic first pass that can be adjusted/extended

@Injectable({ providedIn: "root" })
export class ViewInfoLoader {

    private _userDefinedViews: ViewInfo[] = [];
    private defaultViewId: string;
    private _userAppData: UserAppDataViewModel = new UserAppDataViewModel();

    //private _viewInfoListSubject = new Subject<ViewInfo[]>();
    //private _viewInfoListObservable = this._viewInfoListSubject.asObservable();
    private _defaultTwineViews:  DefaultTwineViews;
    readonly settingsSection = "Views";
    readonly settingsKey = "UserViews";
    readonly defaultViewKey = "DefaultView";

    constructor(
        private translation: TranslocoService,
        private applicationSettingsFacade: ApplicationSettingsFacade)
    {
        this.applicationSettingsFacade.userAppData$.subscribe(userAppDataDto => {
            this.dataLoaded(this._userAppData.loadFromDto(userAppDataDto)); 
        });

        // this should be replaced once we have live costtypes and wbses
        this._defaultTwineViews = new DefaultTwineViews(this.translation, [], []);
    }

    dataLoaded(userAppData: UserAppDataViewModel) {
        if (!userAppData.value || !userAppData.value.settings) 
        {
            userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: { "Views": new ViewSettingsDto() } };
            this.settingsServiceFacade.saveUserAppSettings(userAppData);
        } 
        else if (!userAppData.value.settings[this.settingsSection]) 
        {
            userAppData.value.settings[this.settingsSection] = new ViewSettingsDto();
            this.settingsServiceFacade.saveUserAppSettings(userAppData);
        }
        else {
            let dirty = false;
            if (!userAppData.value.settings[this.settingsSection][this.settingsKey]) {
                userAppData.value.settings[this.settingsSection][this.settingsKey] = new Array<ViewInfo>();
                dirty = true;
            }
            const dtos: any[] = userAppData.value.settings[this.settingsSection][this.settingsKey];
            // Fix accidental TWINE views
            let tviews = dtos.filter(dto => dto['type'] === ViewInfoType.TrimbleSupplied);
            if (tviews.length) {
                dirty = true;
                tviews.forEach(tv => {
                    tv['type'] = ViewInfoType.User;
                    console.log("VIL.ctor: Fixed TV " + tv['name'])
                });
            }

            if (!userAppData.value.settings[this.settingsSection][this.defaultViewKey]) {
                userAppData.value.settings[this.settingsSection][this.defaultViewKey] = ViewInfoKeys.Takeoff;
                dirty = true;
            }
            this.defaultViewId = userAppData.value.settings[this.settingsSection][this.defaultViewKey];
            
            dtos.forEach((dto: any) => {
                // Reconstruct view from DTO
                let view = ViewInfo.deepClone(dto);
                this._userDefinedViews.push(view);
            });
            
            if (dirty) this.settingsServiceFacade.saveUserAppSettings(userAppData);
        }
    }

    set defaultTwineViews(value: DefaultTwineViews) {
        this._defaultTwineViews = value;
    }

    getDefaultViewId(): string {
        return this.defaultViewId;
    }

    setDefaultViewId(value: string) {
        this.defaultViewId = value;
        this.setUserSetting(this.settingsSection, this.defaultViewKey, this.defaultViewId);
    }

    getViewInfoList(): ViewInfo[] {

        // TODO: this is all temp code

        let list: ViewInfo[] = [];

        // add in the twine views
        let names = this._defaultTwineViews.getViewNames();
        names.forEach(name => {
            let vi = this._defaultTwineViews.getViewByName(name);
            if (vi)
                list.push(vi);
        });

        //  and then user's
        this._userDefinedViews.forEach(vi => {
            // Give them clone, for restoration when needed
            let clone = ViewInfo.deepClone(vi);
            list.push(clone);
        });

        return list;
    }


    //get viewInfoList$(): Observable<ViewInfo[]> {
    //    return this._viewInfoListObservable;
    //}

    // TODO: this is assuming we have all viewInfos downloaded from server, should
    // probably return an Observable in case that is not true in the future
    /* Uncomment if needed
    public getByNameAndType(name: string, type: ViewInfoType): ViewInfo {
        if (type === ViewInfoType.TrimbleSupplied) {
            return this._defaultTwineViews.getViewByName(name);
        }

        let viewInfo = this._userDefinedViews.firstOrDefault(vi => vi.name === name);

        if (viewInfo) {
            // Give them clone, for restoration when needed
            return ViewInfo.deepClone(viewInfo);
        }

        return viewInfo;
    }*/

    getById(viewId: string): ViewInfo {
        // User views for now
        return this._userDefinedViews.firstOrDefault(uv => uv.id === viewId);
    }

    restoreView(view: ViewInfo): ViewInfo {
        if (view.type === ViewInfoType.TrimbleSupplied) {
            return this._defaultTwineViews.getViewByName(view.name);
        }

        let found = this._userDefinedViews.mustFind(uv => uv.id === view.id);
        // Give them clone, for restoration when needed
        return ViewInfo.deepClone(found);
    }

    // It just updates the array; callers must get current view and update it first
    updateViewInfo(view: ViewInfo) {
        // Copy clone
        view.changedByUser = false;
        let index = ViewInfo.findIndex(this._userDefinedViews, uv => uv.id === view.id);
        this._userDefinedViews[index] = ViewInfo.deepClone(view);

        this.saveUserViews();
    }

    deleteViewInfo(view: ViewInfo) {
        let found = this._userDefinedViews.firstOrDefault(uv => uv.id === view.id);
        console.log("VIL.DVI: curr", view, found, this._userDefinedViews)
        if (found) {
            this._userDefinedViews.remove(found);
            console.log("VIL.DVI: left", this._userDefinedViews)
            this.saveUserViews();
        }
    }

    addViewInfo(view: ViewInfo) {
        let found = this._userDefinedViews.firstOrDefault(uv => uv.id === view.id);
        if (!found) {
            // Clone before adding the view since caller may change it
            this._userDefinedViews.push(ViewInfo.deepClone(view));
            this.saveUserViews();
        }
    }

    private saveUserViews() {
        // NOTE: The views are saved as DTOs
        this.settingsServiceFacade.setUserSetting(this.settingsSection, this.settingsKey, this._userDefinedViews);
    }
    
    // DEV only
    resetViews() {
        this._userDefinedViews.clear();
        this.saveUserViews();
        this.setDefaultViewId(ViewInfoKeys.Takeoff);
        console.log("VIL.resetViews", this._userDefinedViews.length, this.defaultViewId)
    }

    private setUserSetting(section: string, key: string, value: any) {
      this.applicationSettingsFacade.userAppData$.subscribe(userAppDataDto => {
        this._userAppData.loadFromDto(userAppDataDto);
        if (!this._userAppData.value) {
          this._userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };
        }

        if (!this._userAppData.value.settings[section])
           this._userAppData.value.settings[section] = {};

        this._userAppData.value.settings[section][key] = value;

        this.applicationSettingsFacade.saveUserAppSettings(this._userAppData.toDto());
      })
    }

    private saveEstimateTakeOffItemsPickWindow(data: EstimateTakeOffItemsPickWindow) {
      this.applicationSettingsFacade.userAppData$.subscribe(userAppDataDto => {
        this._userAppData.loadFromDto(userAppDataDto);
        if (!this._userAppData.value) {
          this._userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };
        }

        this._userAppData.value.estimateTakeoffItemsPickWindow = data;
        this.applicationSettingsFacade.saveUserAppSettings(this._userAppData.toDto());
      })
    }

    private getUserSetting(section: string, key: string): any {
      let returnValue = null;

      if (!section || !key)
        return null;

      this.applicationSettingsFacade.userAppData$.subscribe(userAppDataDto => {
        this._userAppData.loadFromDto(userAppDataDto);
        if (!this._userAppData.value || !this._userAppData.value.settings) {
          returnValue = undefined;
        }
        else {
          if (!this._userAppData.value.settings[section])
            returnValue = undefined;
          else
            returnValue = this._userAppData.value.settings[section][key];
        }
      });

      return returnValue;
    }
 }
