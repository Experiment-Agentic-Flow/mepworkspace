/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { SelectCategoryFacade } from "./select-category-facade";
import { Store } from "@ngrx/store";
import { ToolBeltState } from "../tool-belt.reducer";
import { TestBed } from "@angular/core/testing";
import { FittingTreeView } from "../../models/fitting-tree-view-vm";
import { selectManageMode } from "../tool-belt.selector";
import { BooleanObject } from "../../models/boolean-object";
import { ElectricalSettingsReturnCodes } from "../../models/electrical-settings-return-codes";

describe('SelectCategoryFacade', () => {
    let facade: SelectCategoryFacade;
    let store: MockStore<Store>;
    let state: ToolBeltState;

    const initialState = {
        accordionGroups: [],
        systemInfo: [],
        categoryList: [],
        fittingsList: [],
        hangerSpecifications: [],
        sysquePopupConfig: undefined,
        addFittingMode: false,
        manageMode: true,
        curateSearchLastIndex: 0,
        hideGetMoreCurateSearchResult: true,
        rootPath: "",
        updateRootPath: "",
        treeViewItems: [],
        updatedTreeViewItem: new FittingTreeView(),
        projectList: [],
        wireFillList:[],
        varList:[],
        processStatus: {value: false } as BooleanObject,
        isCableTaryType: {value: false } as BooleanObject,
        dockablePanelList: [],
        circuitList:[],
        dockVariables:[false,false],
        isHangerUpdated : {value: false } as BooleanObject,
        isClearanceUpdated : {value: false } as BooleanObject,
        updatedIsOnlyFitting : {value: false } as BooleanObject,
        updated: {value: false } as BooleanObject
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                SelectCategoryFacade,
                provideMockStore({ initialState })],
        });
        store = TestBed.inject(MockStore);

        facade = new SelectCategoryFacade(store);

        state = {
            accordionGroups: [],
            systemInfo: [],
            categoryList: [],
            fittingsList: [],
            hangerSpecifications: [],
            sysquePopupConfig: undefined,
            addFittingMode: false,
            manageMode: true,
            curateSearchLastIndex: 0,
            hideGetMoreCurateSearchResult: true,
            rootPath: "",
            updateRootPath: "",
            treeViewItems: [],
            updatedTreeViewItem: new FittingTreeView(),
            projectList: [],
            wireFillList:[],
            varList:[],
            processStatus: {value: false } as BooleanObject,
            isCableTaryType: {value: false } as BooleanObject,
            dockablePanelList: [],
            circuitList:[],
            dockVariables:[false,false],
            isHangerUpdated : {value: false } as BooleanObject,
            isClearanceUpdated : {value: false } as BooleanObject,
            updatedIsOnlyFitting : {value: false } as BooleanObject,
            updated: {value: false } as BooleanObject,
            invalidShortcut: ElectricalSettingsReturnCodes.Success,
            configurationLocation: '',
            projects: [],
        };
        store.setState(store);
    });

    it('should be created', () => {
        expect(facade).toBeTruthy();
    });

    it('should select manage mode', () => {
        const selectSpy = jest.spyOn(store, "select")
        selectManageMode.projector(state);
        facade.selectManageMode();
        expect(selectSpy).toHaveBeenCalled();
    });

});
