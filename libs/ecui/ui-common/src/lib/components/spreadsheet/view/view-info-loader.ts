import { Injectable } from "@angular/core";
import { ViewInfo, ViewInfoType, ViewInfoKeys } from "@hcworkspace/ecui/ui-common";
import { TranslocoService } from "@ngneat/transloco";
import { ProjectViewService, ProjectViewDto } from "@hcworkspace/ecui/shared/projects/data-access";
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { DefaultTwineViews } from "@hcworkspace/ecui/shared/estimates/feature";
import { UserAppDataViewModel, UserDataModelValue, UserAppSettingManager, UserAppSettingsViews} from "@hcworkspace/ecui/shared/components";
import { StateService } from "../../../application-services/state.service";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
// a fair bit of this might change as we figure out how viewInfos will be managed, but this
// is a basic first pass that can be adjusted/extended

@Injectable({ providedIn: "root" })
export class ViewInfoLoader {

    private twineViews: DefaultTwineViews;
    // Prestine views for restoration
    private userViews: ViewInfo[] = [];
    // VI.group stores project ID
    private projectViews: ViewInfo[] = [];
    // TODO: Uncomment when ready
    //private companyViews: ViewInfo[] = [];
    // Their clones used by caller
    private clones: ViewInfo[] = [];

    private defaultViewId: string = ViewInfoKeys.Takeoff;
    private userAppData: UserAppDataViewModel = new UserAppDataViewModel();

    public projectViewService: ProjectViewService;
    // can set a new method here tpo do fixup on lad
    public upgradeOnLoad = (vi: ViewInfo) => { /* do nothing*/ };

    constructor(
        private translation: TranslocoService,
        private userAppSettingManager: UserAppSettingManager,
        private stateService: StateService) {
        // userAppData is loaded by TwineEstimateModule as a resolver for :estimateId, so it's ready even before the first estimate
        this.stateService.userSettings$.subscribe(userAppDataDto => {
            this.userAppData.loadFromDto(userAppDataDto);
            this.userAppDataLoaded(this.userAppData);
        });

        // this should be replaced once we have live costtypes and wbses
        this.twineViews = new DefaultTwineViews(this.translation, [], [], [], []);
    }
    
    getDefaultViewSettings(): UserAppSettingsViews {
        const defaultViewsSettings: UserAppSettingsViews = {} as UserAppSettingsViews;
        defaultViewsSettings.pinnedViews = [
            { id: ViewInfoKeys.Takeoff, name: ViewInfoKeys.Takeoff, type: ViewInfoType.TrimbleSupplied},
            { id: ViewInfoKeys.TotalsPage, name: ViewInfoKeys.TotalsPage, type: ViewInfoType.TrimbleSupplied},
        ];
        defaultViewsSettings.userViews = [];
        defaultViewsSettings.defaultViewId = ViewInfoKeys.Takeoff;
        return defaultViewsSettings;
    }

    userAppDataLoaded(userAppData: UserAppDataViewModel) {
        let appDataValue = userAppData.value as UserDataModelValue;
        let saveCleanedSettings = false;
 
        if (!userAppData.value) {
            userAppData.value = {};
            appDataValue = userAppData.value as UserDataModelValue;
        }

        if (!appDataValue.views) {
            appDataValue.views = this.getDefaultViewSettings();
            saveCleanedSettings = true;
        }
        
        this.userViews = [];

        if (appDataValue.views.userViews) {
            appDataValue.views.userViews.forEach(viewInfo => {
                if (viewInfo.type != ViewInfoType.User) {
                    saveCleanedSettings = true;
                } else {
                    if (this.userViews.any(uv => uv.id === viewInfo.id)) {
                        console.log("Found duplicated view", viewInfo.name);
                        saveCleanedSettings = true;
                    } else {
                        this.userViews.push(viewInfo as ViewInfo);
                    }
                }
            });
        }

        if ( !appDataValue.views.defaultViewId) {
            appDataValue.views.defaultViewId = ViewInfoKeys.Takeoff;
            saveCleanedSettings = true;
        }

        this.defaultViewId = appDataValue.views.defaultViewId;
        if (saveCleanedSettings) {
            this.stateService.saveUserSettings(userAppData);
        }
    }

    set defaultTwineViews(value: DefaultTwineViews) {
        if (this.twineViews) {
            this.twineViews.dispose();
        }
        this.twineViews = value;
    }

    getDefaultViewId(): string {
        return this.defaultViewId;
    }

    setDefaultViewId(value: string) {
        this.defaultViewId = value;
        this.setViewsUserSetting(FieldPath.nameof<UserAppSettingsViews>("defaultViewId"), this.defaultViewId);
    }

    getViewInfoList(dtos: ProjectViewDto[]): ViewInfo[] {
        const list: ViewInfo[] = [];
        // add in the twine views
        const names = this.twineViews.getViewNames();
        names.forEach(name => {
            const vi = this.twineViews.getViewByName(name);
            if (vi) {
                list.push(vi);
            }
        });

        // then user's
        this.userViews.forEach(vi => {
            // Give them clone, for restoration when needed
            const clone = ViewInfo.deepClone(vi);
            if (this.upgradeOnLoad)
                this.upgradeOnLoad(clone);
            list.push(clone);
        });

        // and then project's
        this.projectViews.clear();
        if (dtos) {
            dtos.forEach(dto => {
                const vi = ViewInfo.deepClone(JSON.parse(dto.value));
                //this.fixBrokenViewInfo(vi);
                this.projectViews.push(vi);

                // Give them clone, for restoration when needed
                const clone = ViewInfo.deepClone(vi);
                if (this.upgradeOnLoad)
                    this.upgradeOnLoad(clone);
                list.push(clone);
            });
        }

        // Reset clones so that callers can pick up PVs
        this.clones = [...list];
        return this.clones;
    }

    updateTwineViews(twineViews: DefaultTwineViews) {
        this.defaultTwineViews = twineViews;

        // Update clones' TWINE views so that they have right number of columns
        const names = this.twineViews.getViewNames();
        names.forEach(name => {
            const vi = this.twineViews.getViewByName(name);
            if (vi) {
                const index = this.clones.findIndex(cl => cl.name === vi.name && cl.type === vi.type);
                if (index !== -1) {
                    this.clones[index] = vi;
                }
            }
        });
    }

    private getViews(type: ViewInfoType) {
        switch (type) {
            case ViewInfoType.User:
                return this.userViews;
            case ViewInfoType.Project:
                return this.projectViews;
            //default:
            //    return this.companyViews;
        }
    }

    getById(viewId: string, type: ViewInfoType): ViewInfo {
        return this.getViews(type).firstOrDefault(uv => uv.id === viewId);
    }

    restoreView(view: ViewInfo): ViewInfo {
        if (view.type === ViewInfoType.TrimbleSupplied) {
            return this.twineViews.getViewByName(view.name);
        }

        const found = this.getViews(view.type).mustFind(uv => uv.id === view.id);
        // Give them clone, for restoration when needed
        const clone = ViewInfo.deepClone(found);
        if (this.upgradeOnLoad)
            this.upgradeOnLoad(clone);

        return clone;
    }

    // It just updates the array; callers must get current view and update it first
    updateViewInfo(view: ViewInfo) {
        const views = this.getViews(view.type);
        // Copy clone
        view.changedByUser = false;
        const index = views.findIndex(uv => uv.id === view.id);
        views[index] = ViewInfo.deepCloneNoTransient(view);
        //this.fixBrokenViewInfo(views[index]);
        switch (view.type) {
            case ViewInfoType.User:
                this.saveUserViews();
                break;
            case ViewInfoType.Project:
                const patch = new JsonPatch();
                patch.replace('/Value', JSON.stringify(view));

                this.projectViewService.update<ProjectViewDto>(view.id, patch).subscribe(
                    () => { },
                    error => console.log("Error updating PV", error)
                );
                break;
        }
    }

    deleteViewInfo(view: ViewInfo) {
        const views = this.getViews(view.type);
        const found = views.firstOrDefault(uv => uv.id === view.id);

        if (found) {
            views.remove(found);

            switch (view.type) {
                case ViewInfoType.User:
                    this.saveUserViews();
                    break;
                case ViewInfoType.Project:
                    this.projectViewService.delete(found.id).subscribe(
                        () => { },
                        error => console.log("Error deleting PV", error)
                    );
                    break;
            }
        }
    }

    addViewInfo(view: ViewInfo) {
        const views = this.getViews(view.type);
        const found = views.firstOrDefault(uv => uv.id === view.id);

        if (!found) {
            // Clone before adding the view since caller may change it
            const clone = ViewInfo.deepCloneNoTransient(view);
            //this.fixBrokenViewInfo(clone);
            views.push(clone);

            switch (view.type) {
                case ViewInfoType.User:
                    this.saveUserViews();
                    break;
                case ViewInfoType.Project:
                    const pv = new ProjectViewDto();
                    pv.id = clone.id;
                    pv.projectId = clone.group;
                    pv.value = JSON.stringify(clone);

                    this.projectViewService.add(pv).subscribe(
                        () => { },
                        error => console.log("Error adding PV", error)
                    );
                    break;
            }
        }
    }

    private saveUserViews() {
        this.setViewsUserSetting(FieldPath.nameof<UserAppSettingsViews>("userViews"), this.userViews);
    }

    savePinnedViews(value: {id: string, type: string, name: string}[]) {
        this.setViewsUserSetting(FieldPath.nameof<UserAppSettingsViews>("pinnedViews"), value);
    }

    private setViewsUserSetting(key: string, value: any) {
        this.userAppSettingManager.setSettingByKeys(value, FieldPath.makeObjectPath(FieldPath.nameof<UserDataModelValue>("views"), key));
    }
}

