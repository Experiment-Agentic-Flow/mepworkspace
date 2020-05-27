import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
//OTM import { ViewInfoDto } from "common/dto/ViewInfo";
import { Observable, Subject } from "rxjs";
//OTM import { ViewInfoServiceClient } from "../../serviceClients/ViewInfoServiceClient";
import { TwineException } from "./TwineException";
import { ViewInfo, ViewInfoType, ViewInfoKeys } from "../view/ViewInfo";
import { DefaultTwineViews } from "../view/DefaultTwineViews";
import { SettingsServiceFacade } from "@hcworkspace/twine-persist";
import { TranslocoService } from "@ngneat/transloco";

// a fair bit of this might change as we figure out how viewInfos will be managed, but this
// is a basic first pass that can be adjusted/extended

@Injectable({ providedIn: "root" })
export class ViewInfoLoader {

    // TODO: Better management for views
    private _userDefinedViews: ViewInfo[] = [];
    private defaultViewId: string;

    //private _viewInfoListSubject = new Subject<ViewInfo[]>();
    //private _viewInfoListObservable = this._viewInfoListSubject.asObservable();
    private _defaultTwineViews:  DefaultTwineViews;
    private settingsSection = "Views";
    private settingsKey = "UserViews";
    private defaultViewKey = "DefaultView";

    constructor(
        private translation: TranslocoService,
        private settingsServiceFacade: SettingsServiceFacade) 
    {   
        this.settingsServiceFacade.userAppData$.subscribe(userAppData => {
            if (userAppData.value.settings[this.settingsSection]) 
            {
                let dirty = false;
                if (userAppData.value.settings[this.settingsSection][this.settingsKey] === null) {
                    userAppData.value.settings[this.settingsSection][this.settingsKey] = new Array<ViewInfo>();
                    dirty = true;
                }
                const dtos = userAppData.value.settings[this.settingsSection][this.settingsKey];

                if (!userAppData.value.settings[this.settingsSection][this.defaultViewKey]) {
                    userAppData.value.settings[this.settingsSection][this.defaultViewKey] = ViewInfoKeys.Takeoff;
                    dirty = true;
                }
                this.defaultViewId = userAppData.value.settings[this.settingsSection][this.defaultViewKey];
                
                dtos.forEach((dto: any) => {
                    // Reconstruct view from DTO
                    const view = new ViewInfo();
                    Object.assign(view, dto);
                    this._userDefinedViews.push(view);
                });
                
                if (dirty) this.settingsServiceFacade.saveUserAppSettings(userAppData);
            }
            else {
                userAppData.value.settings = { "Views": { "UserViews": [], "DefaultView": ViewInfoKeys.Takeoff } };
                this.settingsServiceFacade.saveUserAppSettings(userAppData);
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
        this.settingsServiceFacade.setUserSetting(this.settingsSection, this.defaultViewKey, this.defaultViewId);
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
        this._userDefinedViews.forEach(vi => list.push(vi));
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
        let viewInfo = this._userDefinedViews.firstOrDefault(vi => vi.name === name && vi.type == type);

        if (!viewInfo && type == ViewInfoType.TrimbleSupplied) {
            viewInfo = this._defaultTwineViews.getViewByName(name);
        }

        return viewInfo;
    }

    // TODO: this need to talk to the service
    // It just updates the array; callers must get current view and update it first
    public updateViewInfo() {

        // TODO: this is all temp code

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
        this.settingsServiceFacade.setUserSetting(this.settingsSection, this.settingsKey, this._userDefinedViews);
    }
 }

