/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { SelectSystemFacade } from "./select-system-facade";
import { Store } from "@ngrx/store";
import { ToolBeltState } from "../tool-belt.reducer";
import { TestBed } from "@angular/core/testing";
import { FittingTreeView } from "../../models/fitting-tree-view-vm";
import { selectManageMode, selectSystemInfo } from "../tool-belt.selector";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { UpdateSystemInfoSuccess } from "../toolbelt.actions";
import { SystemInfo } from "libs/sysque/toolbelt/data-access/src/lib/domain/system-info";
import { GlobalConstants } from "../../constants/global-constants";

describe('SelectSystemFacade', () => {
    let facade: SelectSystemFacade;
    let store: MockStore<Store>;
    const localStorage = <LocalStorageService>{};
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
        localStorage.getStorage = jest.fn().mockReturnValue('test');
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                SelectSystemFacade,
                {
                    provide: LocalStorageService,
                    useValue: localStorage,
                },
                provideMockStore({ initialState })],
        });
        store = TestBed.inject(MockStore);

        facade = new SelectSystemFacade(store, localStorage);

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

    it('should select system info', () => {
        const selectSpy = jest.spyOn(store, "select")
        selectSystemInfo.projector(state);
        facade.selectSystemInfo();
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should update system info', () => {
        const data: SystemInfo[] =[ 
            {
            name: 'test1',
            type: 'test2',
            id: '1',
            inVisibility: 'test3',
            },
            {
                name: 'test3',
                type: 'test2',
                id: '2',
                inVisibility: 'test3',
            },
    ];
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.updateSystemInfo(data);
        expect(dispatch).toHaveBeenCalledWith(UpdateSystemInfoSuccess({ systemInfo: data }));
    });

    it('should get the folder path', () => {
        jest.spyOn(localStorage, 'getStorage').mockReturnValue(GlobalConstants.SYSTEM_STATE);
        const result = facade.getSystemState();
        expect(result).toBe(GlobalConstants.SYSTEM_STATE);
        expect(localStorage.getStorage).toHaveBeenCalled();
      });
});
