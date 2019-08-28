import { Location } from "@angular/common";
import { Injectable } from "@angular/core";
import { ViewInfoDto } from "../../../../common/dto/ViewInfo";
import { Observable, Subject } from "rxjs";
import { ViewInfoServiceClient } from "../../serviceClients/ViewInfoServiceClient";
import { TwineException } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException";
import { ViewInfo } from "../view/ViewInfo";
import { ViewUtils } from "../view/ViewUtils";
import { EstimateItem } from "../data/EstimateItem";
import { WbsItem } from "../data/WbsItem";
import { WbsType } from "../data/WbsType";
import { CostType } from "../data/CostType";

// a fair bit of this might change as we figure out how viewInfos will be managed, but this
// is a basic first pass that can be adjusted/extended

@Injectable({ providedIn: "root" })
export class ViewInfoLoader {

    private _viewInfoList: ViewInfo[];

    private _viewInfoListSubject = new Subject<ViewInfo[]>();
    private _viewInfoListObservable = this._viewInfoListSubject.asObservable();

    constructor(
        private _viewInfoServiceClient: ViewInfoServiceClient,
        public location: Location) {

        this._viewInfoList = [];

        // although these are still called "mock", there is a good case to be made
        // that there should be a default filter on the client for each type of record that can be
        // optionally overridden by a version stored on the server.  Additionally,
        // the request for a list of viewInfos should really include an optional passed-in type
        const mockNames = ViewUtils.getMockViewInfoNameList();
        const list: ViewInfo[] = [];
        mockNames.forEach(mn => {
            const find = list.firstOrDefault(vi => vi.name == mn);
            if (!find) {
                const mock = ViewUtils.getMockViewInfo(mn);
                list.push(mock);
            }
        });

        this._viewInfoList = list;

        this.loadViewInfoList();
    }

    get viewInfoList$(): Observable<ViewInfo[]> {
        return this._viewInfoListObservable;
    }

    public loadViewInfoList() {
        this._viewInfoServiceClient.getNameTypeValueList().subscribe(
            data => {
                const list = this._viewInfoList;
                // the data returned is not an array of viewInfo, it it an array of ViewInfoDto where the 'value'
                // is a json string containing the viewInfo
                data.forEach(d => {
                    try {
                        const name = Object.defaultIfUndefined<string>(d.name, "");
                        const typeId = Object.defaultIfUndefined<string>(d.type, "");
                        const value = Object.defaultIfUndefined<string>(d.value, "");
                        const id = d.id;
                        if (!d.isDeleted) {
                            const viewInfo = ViewInfo.fromJsonString(value);

                            viewInfo.id = Object.throwIfUndefined(id);

                            const find = list.firstOrDefault(vi => vi.name == name && vi.viewRecTypeId == typeId);
                            if (find) {
                                // the list contains a viewInfo with this name already, so we should
                                // replace it (at the same index)
                                const ix = list.indexOf(find);

                                list.removeAtIndex(ix);
                                list.splice(ix, 0, viewInfo);
                            }
                            else
                                list.push(viewInfo);
                        }
                    } catch (error) {
                        TwineException.logException(error);
                    }
                });

                this._viewInfoListSubject.next(list);
            },
            error => console.log(error)
        );
    }

    // TODO: this is assuming we have all viewInfos downloaded from server, should
    // probably return an Observable in case that is not true in the future
    public getByName(name: string): ViewInfo {
        return this._viewInfoList.firstOrDefault(vi => vi.name == name);
    }

    public addViewInfo(viewInfo: ViewInfo): Observable<ViewInfoDto> {
        const find = this._viewInfoList.firstOrDefault(vi => vi.name == viewInfo.name);
        if (!find)
            this._viewInfoList.push(viewInfo);

        const result = this._viewInfoServiceClient.addViewInfo(viewInfo.toDto());

        result.subscribe(
            data => {
                viewInfo.id = Object.throwIfUndefined(data.id);
            },
            error => {
                console.log(error);
            }
        );

        return result;
    }

    public updateViewInfo(viewInfo: ViewInfo): Observable<ViewInfoDto> {
        if (viewInfo.id != 0)
            return this._viewInfoServiceClient.updateViewInfo(viewInfo.toDto());

        return this.addViewInfo(viewInfo);
    }

    // This seems like a bit of a hack, will want to rethink this at some point
    public viewInfoListKick(): void {
        this._viewInfoListSubject.next(this._viewInfoList);
    }

}

