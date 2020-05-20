import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
//OTM import { ViewInfoDto } from "common/dto/ViewInfo";
import { Observable, Subject } from "rxjs";
//OTM import { ViewInfoServiceClient } from "../../serviceClients/ViewInfoServiceClient";
import { TwineException } from "./TwineException";
import { ViewInfo, ViewInfoType } from "../view/ViewInfo";
import { DefaultTwineViews } from "../view/DefaultTwineViews";
import { SettingsServiceFacade } from "@hcworkspace/twine-persist";
import { TranslocoService } from "@ngneat/transloco";

// a fair bit of this might change as we figure out how viewInfos will be managed, but this
// is a basic first pass that can be adjusted/extended

@Injectable({ providedIn: "root" })
//@Injectable()
export class ViewInfoLoader {

    private _userDefinedViews: ViewInfo[] = [];

    //private _viewInfoListSubject = new Subject<ViewInfo[]>();
    //private _viewInfoListObservable = this._viewInfoListSubject.asObservable();
    private _defaultTwineViews:  DefaultTwineViews;
    private settingsSection = "Views";
    private settingsKey = "UserViews";

    constructor(
        private translation: TranslocoService,
        private settingsServiceFacade: SettingsServiceFacade) 
    {   
        this.settingsServiceFacade.userAppData$.subscribe(userAppData => {
            if (!userAppData.value.settings) {
                userAppData.value.settings = { "Views": { "UserViews": [] } };
                console.log("Saving settings", userAppData.value.settings)
                this.settingsServiceFacade.saveUserAppSettings(userAppData);
            } 
            else if (userAppData.value.settings[this.settingsSection]) 
            {
                if (userAppData.value.settings[this.settingsSection][this.settingsKey] === null) {
                    userAppData.value.settings[this.settingsSection][this.settingsKey] = new Array<ViewInfo>();
                    console.log("Saving UserViews", userAppData.value.settings)
                    this.settingsServiceFacade.saveUserAppSettings(userAppData);
                }
                this._userDefinedViews = userAppData.value.settings[this.settingsSection][this.settingsKey];

                if (this._userDefinedViews.length == 1 && this._userDefinedViews[0] === null) {
                    this._userDefinedViews.removeAtIndex(0);
                    userAppData.value.settings[this.settingsSection][this.settingsKey].removeAtIndex(0)
                    this.settingsServiceFacade.saveUserAppSettings(userAppData);
                    console.log("Fixed null element", userAppData, this._userDefinedViews)
                }
                console.log("Loaded user views", this._userDefinedViews)
            }
        });

        // this should be replaced once we have live costtypes and wbses
        this._defaultTwineViews = new DefaultTwineViews(this.translation, [], []);        
    }

    set defaultTwineViews(value: DefaultTwineViews) {
        this._defaultTwineViews = value;
    }        

    getViewInfoList(): ViewInfo[] {

        // TODO: this is all temp code

        let list: ViewInfo[] = [];
        
        // add in the twine views
        let names = this._defaultTwineViews.getViewNames();
        names.forEach(name => {
            let found = this._userDefinedViews.firstOrDefault(vi => vi.name == name && vi.type == ViewInfoType.TrimbleSupplied);
            if (!found) {
                let vi = this._defaultTwineViews.getViewByName(name);
                if (vi)
                    list.push(vi);
            }   
        });

        //  and then user's
        this._userDefinedViews.forEach(vi => list.push(vi));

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
    public updateViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code


        let found = this._userDefinedViews.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if (found) {
            this._userDefinedViews.remove(found);
        }

        // TEMP: update is add if not found
        this._userDefinedViews.push(viewInfo);

        this.settingsServiceFacade.setUserSetting(this.settingsSection, this.settingsKey, this._userDefinedViews);
    }

    // TODO: this need to talk to the service
    public deleteViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code


        let found = this._userDefinedViews.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if (found) {
            this._userDefinedViews.remove(found);
        }

        this.settingsServiceFacade.setUserSetting(this.settingsSection, this.settingsKey, this._userDefinedViews);
    }

    // TODO: this need to talk to the service
    public addViewInfo(viewInfo: ViewInfo) {
        
        // TODO: this is all temp code

        let found = this._userDefinedViews.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if ( ! found) {
            this._userDefinedViews.push(viewInfo);
        }

        this.settingsServiceFacade.setUserSetting(this.settingsSection, this.settingsKey, this._userDefinedViews);
    }
 }

