import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
//OTM import { ViewInfoDto } from "common/dto/ViewInfo";
import { Observable, Subject } from "rxjs";
//OTM import { ViewInfoServiceClient } from "../../serviceClients/ViewInfoServiceClient";
import { TwineException } from "./TwineException";
import { ViewInfo, ViewInfoType } from "../view/ViewInfo";
import { DefaultTwineViews } from "../view/DefaultTwineViews";

// a fair bit of this might change as we figure out how viewInfos will be managed, but this
// is a basic first pass that can be adjusted/extended

@Injectable({ providedIn: "root" })
//@Injectable()
export class ViewInfoLoader {

    private _viewInfoList: ViewInfo[];

    //private _viewInfoListSubject = new Subject<ViewInfo[]>();
    //private _viewInfoListObservable = this._viewInfoListSubject.asObservable();
    private _defaultTwineViews:  DefaultTwineViews;

    constructor() {
        //OTM private _viewInfoServiceClient: ViewInfoServiceClient,
        //public location: Location) {

        this._viewInfoList = [];

        // this should be replaced once we have live costtypes and wbses
        this._defaultTwineViews = new DefaultTwineViews([], []);        
    }

    set defaultTwineViews(value: DefaultTwineViews) {
        this._defaultTwineViews = value;
    }        

    getViewInfoList(numUsers: number): ViewInfo[] {

        // TODO: this is all temp code

        let list: ViewInfo[] = [];
        this._viewInfoList.forEach(vi => list.push(vi));

        // add in the twine views
        let names = this._defaultTwineViews.getViewNames();
        names.forEach(name => {
            let found = this._viewInfoList.firstOrDefault(vi => vi.name == name && vi.type == ViewInfoType.TrimbleSupplied);
            if (!found) {
                let vi = this._defaultTwineViews.getViewByName(name);
                if (vi)
                    list.push(vi);
            }   
        });

        //DW:TEST
        for (let i = 0; i < numUsers; i++) {
            const uv = new ViewInfo();
            uv.type = ViewInfoType.User;
            uv.name = "User View " + i;
            list.push(uv);
        }
        return list;
    }        
    

    //get viewInfoList$(): Observable<ViewInfo[]> {
    //    return this._viewInfoListObservable;
    //}
    
    // TODO: this is assuming we have all viewInfos downloaded from server, should
    // probably return an Observable in case that is not true in the future
    public getByNameAndType(name: string, type: ViewInfoType): ViewInfo {
        let viewInfo = this._viewInfoList.firstOrDefault(vi => vi.name == name && vi.type == type);

        if (!viewInfo && type == ViewInfoType.TrimbleSupplied) {
            viewInfo = this._defaultTwineViews.getViewByName(name);
        }

        return viewInfo;
    }

    // TODO: this need to talk to the service
    public updateViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code


        let found = this._viewInfoList.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if (found) {
            this._viewInfoList.remove(found);
        }

        // TEMP: update is add if not found
        this._viewInfoList.push(viewInfo);

    }

    // TODO: this need to talk to the service
    public deleteViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code


        let found = this._viewInfoList.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type);
        if (found) {
            this._viewInfoList.remove(found);
        }
    }

    // TODO: this need to talk to the service
    public addViewInfo(viewInfo: ViewInfo) {

        // TODO: this is all temp code

        let found = this._viewInfoList.firstOrDefault(vi => vi.name == viewInfo.name && vi.type == viewInfo.type)
        if ( ! found) {
            this._viewInfoList.push(found);
        }
    }
 }

