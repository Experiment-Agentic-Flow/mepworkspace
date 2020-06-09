import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
//OTM import { ViewInfoDto } from "common/dto/ViewInfo";
import { Observable, Subject } from "rxjs";
//OTM import { ViewInfoServiceClient } from "../../serviceClients/ViewInfoServiceClient";
import { TwineException } from "./TwineException";
import { ViewInfo, ViewInfoType, ViewInfoKeys } from "../view/ViewInfo";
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
    private settingsSection = "Views";
    private settingsKey = "UserViews";
    private defaultViewKey = "DefaultView";

    constructor(
        private translation: TranslocoService,
        private applicationSettingsFacade: ApplicationSettingsFacade)
    {
        this.applicationSettingsFacade.userAppData$.subscribe(userAppDataDto => {
            this._userAppData.loadFromDto(userAppDataDto);
            if (this._userAppData.value.settings[this.settingsSection])
            {
                let dirty = false;
                if (this._userAppData.value.settings[this.settingsSection][this.settingsKey] === null) {
                    this._userAppData.value.settings[this.settingsSection][this.settingsKey] = new Array<ViewInfo>();
                    dirty = true;
                }
                const dtos: any[] = this._userAppData.value.settings[this.settingsSection][this.settingsKey];
                // Fix accidental TWINE views
                let tviews = dtos.filter(dto => dto['type'] === ViewInfoType.TrimbleSupplied);
                if (tviews.length) {
                    dirty = true;
                    tviews.forEach(tv => tv['type'] = ViewInfoType.User);
                }

                if (!this._userAppData.value.settings[this.settingsSection][this.defaultViewKey]) {
                  this._userAppData.value.settings[this.settingsSection][this.defaultViewKey] = ViewInfoKeys.Takeoff;
                    dirty = true;
                }
                this.defaultViewId = this._userAppData.value.settings[this.settingsSection][this.defaultViewKey];

                dtos.forEach((dto: any) => {
                    // Reconstruct view from DTO
                    let view = ViewInfo.cloneView(dto);
                    this._userDefinedViews.push(view);
                });

                if (dirty) this.applicationSettingsFacade.saveUserAppSettings(this._userAppData.toDto());
            }
            else {
                this._userAppData.value.settings = { "Views": { "UserViews": [], "DefaultView": ViewInfoKeys.Takeoff } };
                this.applicationSettingsFacade.saveUserAppSettings(this._userAppData.toDto());
            }
        });

        // this should be replaced once we have live costtypes and wbses
        this._defaultTwineViews = new DefaultTwineViews(this.translation, [], []);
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
            list.push(ViewInfo.cloneView(vi));
        });
        // Hm, there's an inconsistency here:
        // 1. If user changes a TWINE view and switches estimate, then the change will be lost (w/o prompting user to save as)
        // 2. But for user view, the changes STAYS (even after switching back from CL)

        return list;
    }


    //get viewInfoList$(): Observable<ViewInfo[]> {
    //    return this._viewInfoListObservable;
    //}

    // TODO: this is assuming we have all viewInfos downloaded from server, should
    // probably return an Observable in case that is not true in the future
    public getByNameAndType(name: string, type: ViewInfoType): ViewInfo {
        if (type === ViewInfoType.TrimbleSupplied) {
            return this._defaultTwineViews.getViewByName(name);
        }

        let viewInfo = this._userDefinedViews.firstOrDefault(vi => vi.name === name);

        if (viewInfo) {
            // Give them clone, for restoration when needed
            return ViewInfo.cloneView(viewInfo);
        }

        return viewInfo;
    }

    restoreView(view: ViewInfo): ViewInfo {
        if (view.type === ViewInfoType.TrimbleSupplied) {
            return this._defaultTwineViews.getViewByName(view.name);
        }

        let found = this._userDefinedViews.mustFind(uv => uv.id === view.id);
        // Give them clone, for restoration when needed
        return ViewInfo.cloneView(found);
    }

    // TODO: this need to talk to the service
    // It just updates the array; callers must get current view and update it first
    public updateViewInfo(view: ViewInfo) {

        // TODO: this is all temp code
        // Copy clone
        let found = this._userDefinedViews.mustFind(uv => uv.id === view.id);
        found = ViewInfo.cloneView(view);

        this.saveUserViews();
    }

    // TODO: this need to talk to the service
    public deleteViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code


        let found = this._userDefinedViews.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if (found) {
            this._userDefinedViews.remove(found);
        }

        this.saveUserViews();
    }

    // TODO: this need to talk to the service
    public addViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code

        let found = this._userDefinedViews.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if ( ! found) {
            this._userDefinedViews.push(viewInfo);
        }

        this.saveUserViews();
    }

    private saveUserViews() {
        // TODO: Callback for caller
        // The views are saved as DTOs
        this.setUserSetting(this.settingsSection, this.settingsKey, this._userDefinedViews);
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
