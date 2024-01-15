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
