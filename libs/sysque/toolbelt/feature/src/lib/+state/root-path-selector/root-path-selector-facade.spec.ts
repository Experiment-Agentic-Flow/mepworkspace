/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ToolBeltState } from '../tool-belt.reducer';
import { RootPathSelectorFacade } from './root-path-selector-facade';
import { TestBed } from '@angular/core/testing';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { RootpathService } from '../../../../../utils/src/lib/rootpath.service';
import { selectRootPath } from '../tool-belt.selector';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { BooleanObject } from '../../models/boolean-object';
import { ElectricalSettingsReturnCodes } from '../../models/electrical-settings-return-codes';

describe('RootPathSelectorFacade', () => {
    let facade: RootPathSelectorFacade;
    let store: MockStore<ToolBeltState>;
    let state: ToolBeltState;
    let messageService = <DotNetRequestMessageService>{ sendRequest: jest.mock };
    let service = <RootpathService>{};
    const initialState = {
        rootPath: "test",
    }

    beforeEach(() => {
        service.setRootPathChange = jest.fn();
        messageService = { sendRequest: jest.fn() } as any;
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                RootPathSelectorFacade,
                {
                    provide: RootpathService,
                    useValue: service,
                },
                provideMockStore({ initialState })],
        });
        store = TestBed.inject(MockStore);

        messageService = TestBed.inject(DotNetRequestMessageService);

        facade = new RootPathSelectorFacade(messageService, store, service);
        state = {
            accordionGroups: [],
            systemInfo: [],
            categoryList: [],
            fittingsList: [],
            hangerSpecifications: [],
            sysquePopupConfig: undefined,
            addFittingMode: false,
            manageMode: false,
            curateSearchLastIndex: 0,
            hideGetMoreCurateSearchResult: true,
            rootPath: "test",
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
        }
        store.setState(state);
    });

    it('should be created', () => {
        expect(facade).toBeTruthy();
    });

    it('should initialize root path', () => {
        const selectSpy = jest.spyOn(store, 'select');
        selectRootPath.projector(state);
        facade.initializeRootPath();
        expect(selectSpy).toHaveBeenCalled();
    });

    it('should call setRootPathChange on setRootPath', () => {
        const spy = jest.spyOn(service, 'setRootPathChange');
        facade.setRootPath('test');
        expect(spy).toHaveBeenCalled();
      });

    it('should select the root path when selectRootPath is called', () => {
        const spy = jest.spyOn(messageService, 'sendRequest');
        facade.selectRootPath();
        expect(spy).toHaveBeenCalled();
    });
});
