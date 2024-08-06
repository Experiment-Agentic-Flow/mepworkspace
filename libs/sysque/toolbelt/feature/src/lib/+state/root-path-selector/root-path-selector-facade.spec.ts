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
  let messageService;
  let service = <RootpathService>{};
  const initialState = {
    rootPath: 'test',
  };

  beforeEach(() => {
    if (!(window as any).DotNetRequest) {
      (window as any).DotNetRequest = function (message: any) {
        console.log('Mock DotNetRequest handler called with message:', message);
      };
    }
    
    service.setRootPathChange = jest.fn();
    messageService = { sendRequestAsync: jest.fn() } as any;
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        RootPathSelectorFacade,
        {
          provide: RootpathService,
          useValue: service,
        },
        provideMockStore({ initialState }),
      ],
    });
    store = TestBed.inject(MockStore);

    messageService = TestBed.inject(DotNetRequestMessageService);

    facade = new RootPathSelectorFacade(messageService, store, service);
    state = {
      accordionGroups: [],
      systemInfo: [],
      categoryList: [],
      fittingList: [],
      hangerSpecifications: [],
      sysquePopupConfig: undefined,
      addFittingMode: false,
      manageMode: false,
      curateSearchLastIndex: 0,
      hideGetMoreCurateSearchResult: true,
      rootPath: 'test',
      updateRootPath: '',
      treeViewItems: [],
      updatedTreeViewItem: new FittingTreeView(),
      projectList: [],
      wireFillList: [],
      varList: [],
      processStatus: { value: false } as BooleanObject,
      isCableTaryType: { value: false } as BooleanObject,
      dockablePanelList: [],
      circuitList: [],
      isHangerUpdated: { value: false } as BooleanObject,
      isClearanceUpdated: { value: false } as BooleanObject,
      isProcessFittingsOnly: '',
      invalidShortcut: ElectricalSettingsReturnCodes.Success,
      configurationLocation: '',
      projects: [],
    };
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
    const spy = jest.spyOn(messageService, 'sendRequestAsync');
    facade.selectRootPath();
    expect(spy).toHaveBeenCalled();
  });
});
