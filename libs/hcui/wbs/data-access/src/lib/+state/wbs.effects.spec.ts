import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Tier, WbsNode } from '@hcworkspace/hcui/wbs/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { ObservableWithSubscriptions } from 'jest-marbles/typings';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import * as TC from 'trimble-connect-sdk';
import { NodeResponse } from 'trimble-connect-sdk';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { MockService } from 'ng-mocks';
import { WbsService } from '../services/wbs.service';
import * as WbsActions from './wbs.actions';
import { WbsEffects } from './wbs.effects';
import { HcuiWbsCommands, HcuiWbsEvents } from '@hcworkspace/hcui/wbs/api';
import { WbsFacade } from './wbs.facade';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { signal } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

describe('WbsEffects', () => {
  let actions$: Observable<any>;
  let effects: WbsEffects;
  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    const mepToastServiceStub = <any>{
      error() {},
    };

    const toasterServiceStub = <any>{
      error() {},
    };

    let wbsServiceStub: WbsService = <any>{
      loadReferenceData() {},
      updateWbsTags() {},
      loadTags() {},
      createForest() {},
      createCategories() {},
      getCategory() {},
      listTrees() {},
    };

    const wbsFacade: WbsFacade = <any>{
      getRegionalWbsReferenceData() {
        return of();
      },
      get customerForestId$() {
        return EMPTY;
      },
      get additionalTreesToCreate$() {
        return EMPTY;
      },
      get defaultNodeCopies$() {
        return EMPTY;
      },
      get activeWbsNodes$() {
        return EMPTY;
      },
      get wbsNodes$() {
        return EMPTY;
      },
    };

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      get applicationSettings$() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        WbsEffects,
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        { provide: ToastService, useFactory: () => toasterServiceStub },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacade },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(WbsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createCustomerForest$', () => {
    it('should call createCustomerForest() method and dispatch createCustomerForestWbsSuccess action with wbsTreeResponse and additionalTreesToCreate when service result is Ok', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId',
      };
      jest.spyOn(wbsServiceStub, 'createForest').mockReturnValue(of(treeResponse));

      const firstTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const secondTree = { treeId: 'testTree2', treeName: 'Tree 2' };
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [firstTree, secondTree],
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('(a)', {
          a: WbsActions.createCustomerForestWbsSuccess({
            wbsTreeResponse: treeResponse,
            additionalTreesToCreate: [secondTree],
          }),
        })
      );

      expect(wbsServiceStub.createForest).toHaveBeenCalledTimes(1);
    });

    it('should dispatch wbsSetupError action when there is an error from WbsService', () => {
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [{ treeId: '1', treeName: 'tree' }],
        }),
      });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to create customer Work Breakdown repository.';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const wbsServiceStub = TestBed.inject(WbsService);

      jest.spyOn(wbsServiceStub, 'createForest').mockReturnValue(cold('#', {}, 'error'));

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should return checkAndCreateCustomerWbsForest action when there is an error with retry on true', () => {
      const customerId = 'test_custId';
      const referenceTreeIdNameList = [{ treeId: '1', treeName: 'tree' }];
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'createForest').mockReturnValue(cold('#', {}, { retry: true }));

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkAndCreateCustomerWbsForest({
            customerId: customerId,
            referenceTreeIdNameList: referenceTreeIdNameList,
          }),
        })
      );
    });

    it('should exclude "Work Breakdown" tree ', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId',
      };
      jest.spyOn(wbsServiceStub, 'createForest').mockReturnValue(of(treeResponse));

      const workBreakdownTree = { treeId: 'WorkBreakdownId', treeName: 'Work Breakdown' };
      const secondTree = { treeId: 'testTree2', treeName: 'Tree 2' };
      const thirdTree = { treeId: 'testTree3', treeName: 'Tree 3' };

      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [workBreakdownTree, secondTree, thirdTree],
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('(a)', {
          a: WbsActions.createCustomerForestWbsSuccess({
            wbsTreeResponse: treeResponse,
            additionalTreesToCreate: [thirdTree],
          }),
        })
      );

      expect(wbsServiceStub.createForest).toHaveBeenCalledTimes(1);
    });
  });

  describe('wbsSetupError$', () => {
    const messageCases = [
      {
        message: 'error message',
        error: { message: 'error-stack' },
      },
      {
        message: 'error message',
      },
    ];
    messageCases.forEach((payloadError) => {
      it('should redirect to /apiError when wbsSetupError action is dispatched and call error', () => {
        const router = TestBed.inject(Router);
        const routerSpy = jest.spyOn(router, 'navigate');

        const mepToastService = TestBed.inject(MepToastService);
        const mepToastServiceSpy = jest.spyOn(mepToastService, 'error');

        actions$ = hot('a', { a: WbsActions.wbsSetupError(payloadError) });

        const effects = TestBed.inject(WbsEffects);

        expect(effects.wbsSetupError$).toBeObservable(actions$ as ObservableWithSubscriptions);
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
        expect(mepToastServiceSpy).toHaveBeenCalledWith('Something went wrong. Please try again later.');
      });
    });
  });

  describe('loadReferenceData$', () => {
    it('should return wbsReferenceDataSuccess action', fakeAsync(() => {
      actions$ = of(HcuiWbsCommands.loadWbsReferenceData());
      const wbsService = TestBed.inject(WbsService);

      const wbsReferenceDataResponse: WbsReferenceData[] = [
        {
          forestId: 'testForestId',
          id: 'testId',
          industry: Industry.Electrical,
          region: 'US',
          treeId: 'testTreeId',
          treeName: 'testTreeName',
          tier: Tier.Base,
          color: 'blue',
        },
      ];

      jest.spyOn(wbsService, 'loadReferenceData').mockReturnValue(of(wbsReferenceDataResponse));

      const effects = TestBed.inject(WbsEffects);
      const result = [];
      effects.loadReferenceData$.subscribe((response) => {
        result.push(response);
      });
      tick();

      expect(result[0]).toEqual(WbsActions.loadWbsReferenceDataSuccess(wbsReferenceDataResponse));
      expect(wbsService.loadReferenceData).toHaveBeenCalledTimes(1);
    }));

    it('should return wbsSetupError action when there is an error from WbsService', fakeAsync(() => {
      actions$ = of(HcuiWbsCommands.loadWbsReferenceData());
      const wbsService = TestBed.inject(WbsService);
      const translocoService = TestBed.inject(TranslocoService);

      const fakeError = 'Failed to load Work Breakdown reference data.';
      jest.spyOn(wbsService, 'loadReferenceData').mockReturnValue(throwError(() => 'error'));
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);

      const payloadError = { message: fakeError, error: 'error' };
      const effects = TestBed.inject(WbsEffects);
      const result = [];
      effects.loadReferenceData$.subscribe((response) => {
        result.push(response);
      });
      tick();

      expect(result[0]).toEqual(WbsActions.wbsSetupError(payloadError));
    }));
  });

  describe('checkforCustomerWbsForest$', () => {
    [
      { result: null },
      { result: undefined },
      {
        result: <any>{
          data: {
            items: [],
          },
        },
      },
    ].forEach((testData) => {
      it('should dispatch [Wbs] Check And Create Customer Wbs Forest on checkforCustomerWbsForest action when there are no trees for the current customer', () => {
        jest
          .spyOn(applicationSettingsApi, 'applicationSettings$', 'get')
          .mockReturnValue(of(<any>{ tenant: '12345678' }));
        const referenceTree = { treeId: '12', treeName: 'tree' };

        const wbsServiceStub = TestBed.inject(WbsService);
        jest.spyOn(wbsServiceStub, 'listTrees').mockReturnValue(of(testData.result));

        actions$ = hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: [referenceTree] }) });

        const subject: WbsEffects = TestBed.inject(WbsEffects);

        expect(subject.checkForCustomerWbsForest$).toBeObservable(
          hot('a', {
            a: WbsActions.checkAndCreateCustomerWbsForest({
              customerId: '12345678',
              referenceTreeIdNameList: [referenceTree],
            }),
          })
        );
      });
    });

    it('should dispatch [Wbs] Set Customer Forest on checkforCustomerWbsForest action when there are tress for the current customer ', () => {
      const customerId = '12345678';
      jest
        .spyOn(applicationSettingsApi, 'applicationSettings$', 'get')
        .mockReturnValue(of(<any>{ tenant: customerId }));
      const referenceTree = { treeId: '12', treeName: 'tree' };

      const trees = <any>{
        data: {
          items: [
            {
              id: 'forestId',
              name: 'forestName',
            },
          ],
        },
      };

      const wbsServiceStub = TestBed.inject(WbsService);
      jest.spyOn(wbsServiceStub, 'listTrees').mockReturnValue(of(trees));

      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);
      const expectedCustomerForest = `MepWbsCustomerForest_${customerId}_${environmentType}`;

      actions$ = hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: [referenceTree] }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.setCustomerForest({
            forestId: expectedCustomerForest,
            referenceTreeIdNameList: [referenceTree],
          }),
        })
      );
    });
  });

  describe('loadReferenceDataSuccess$', () => {
    it('should call getRegionalWbsReferenceData', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const region = 'US';
      const industry = Industry.Electrical;
      jest
        .spyOn(applicationSettingsApi, 'applicationSettings$', 'get')
        .mockReturnValue(of(<any>{ industry: industry, region: region }));
      const wbsFacade = TestBed.inject(WbsFacade);
      const wbsReferenceDataList: WbsReferenceData[] = [
        {
          forestId: 'testForestId',
          id: 'testId',
          industry: industry,
          region: region,
          treeId: 'testTreeId',
          treeName: 'testTreeName',
          tier: Tier.Pro,
          color: 'red',
        },
      ];
      const selectorSpy = jest
        .spyOn(wbsFacade, 'getRegionalWbsReferenceData')
        .mockReturnValue(of(wbsReferenceDataList));

      effects = TestBed.inject(WbsEffects);

      const expectedReferenceTreeIdNameList = wbsReferenceDataList.map<{ treeId: string; treeName: string }>((wbs) => {
        return { treeId: wbs.treeId, treeName: wbs.treeName };
      });

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        hot('a', {
          a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: expectedReferenceTreeIdNameList }),
        })
      );
      expect(selectorSpy).toHaveBeenCalledWith(region);
    });

    it('should return wbsError action when a reference data wbs is not defined', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      jest
        .spyOn(applicationSettingsApi, 'applicationSettings$', 'get')
        .mockReturnValue(of(<any>{ industry: 'Electrical', region: 'UK' }));

      const wbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'getRegionalWbsReferenceData').mockReturnValue(of(null));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to setup Work Breakdown data';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      const payloadError = { message: fakeError };

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        cold('a', { a: WbsActions.wbsSetupError(payloadError) })
      );
      expect(wbsFacade.getRegionalWbsReferenceData).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadNodes$', () => {
    it('should return loadNodesSuccess action with the tags payload', () => {
      const forestId = 'testForest';
      const treeId = 'testtreeId';
      const expectedPayload = [{ forestId: forestId, treeId: treeId, deletedNodes: true }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const tags = [
        <WbsNode>{
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeName',
          id: 'testNodeId',
          deleted: undefined,
        },
        <WbsNode>{
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeName',
          id: 'testNodeId',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'loadTags').mockReturnValue(of(tags));

      effects = TestBed.inject(WbsEffects);
      const expectedTags: WbsNode[] = [
        {
          forestId: tags[0].forestId,
          treeId: tags[0].treeId,
          nodeName: tags[0].nodeName,
          id: tags[0].id,
          deleted: undefined,
          isDefaultNodeCopy: false,
        },
        {
          forestId: tags[1].forestId,
          treeId: tags[1].treeId,
          nodeName: tags[1].nodeName,
          id: tags[1].id,
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      expect(effects.loadNodes$).toBeObservable(hot('a', { a: WbsActions.loadNodesSuccess({ tags: expectedTags }) }));
      expect(wbsService.loadTags).toHaveBeenCalledTimes(1);
    });

    it('should carry the orderKey through for tags that already have one assigned', () => {
      const forestId = 'testForest';
      const treeId = 'testtreeId';
      const expectedPayload = [{ forestId: forestId, treeId: treeId, deletedNodes: true }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const tags = [
        <WbsNode>{
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeName',
          id: 'testNodeId',
          deleted: false,
          orderKey: 2.5,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'loadTags').mockReturnValue(of(tags));

      effects = TestBed.inject(WbsEffects);
      const expectedTags: WbsNode[] = [
        {
          forestId: tags[0].forestId,
          treeId: tags[0].treeId,
          nodeName: tags[0].nodeName,
          id: tags[0].id,
          deleted: false,
          isDefaultNodeCopy: false,
          orderKey: 2.5,
        },
      ];

      expect(effects.loadNodes$).toBeObservable(hot('a', { a: WbsActions.loadNodesSuccess({ tags: expectedTags }) }));
    });

    it('should return loadNodesError action when there is an error on load nodes', () => {
      const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'loadTags').mockReturnValue(cold('#', {}, 'error'));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadNodes$).toBeObservable(hot('a', { a: WbsActions.loadNodesError() }));
    });

    it('should return loadNodes action when there is an error with retry on true', () => {
      const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'loadTags').mockReturnValue(cold('#', {}, { retry: true }));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) })
      );
    });
  });

  describe('createNode$', () => {
    const isDeletedCases = [
      {
        isDeleted: false,
      },
      {
        isDeleted: undefined,
      },
      {
        isDeleted: null,
      },
    ];
    isDeletedCases.forEach((testData) => {
      it('should return createNodeSuccess action with the node payload when result response is OK', () => {
        const customerForestId = 'Mep_customer_forest';
        const treeId = 'treeId1';
        const wbsNode: WbsNode = <WbsNode>{
          forestId: customerForestId,
          treeId: treeId,
          id: null,
          nodeName: 'nodeName',
          deleted: testData.isDeleted,
        };
        const nodeId = '1235-5467';
        const expectedServiceNode = wbsNode;
        expectedServiceNode.id = nodeId;

        const serviceResponse: WbsNode[] = [wbsNode];

        const wbsService = TestBed.inject(WbsService);
        const updateWbsTagsSpy = jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(serviceResponse));

        jest.spyOn(window.console, 'error').mockReturnValue((<any>{ error: 'error' }) as any);

        actions$ = hot('a', { a: WbsActions.createNode({ node: wbsNode }) });

        effects = TestBed.inject(WbsEffects);
        const expectedNode: WbsNode = <WbsNode>{
          forestId: customerForestId,
          treeId: treeId,
          id: nodeId,
          nodeName: 'nodeName',
          deleted: false,
        };

        expect(effects.createNode$).toBeObservable(
          hot('a', { a: WbsActions.createNodeSuccess({ node: expectedNode }) })
        );

        const expectedWbsTagsForUpdate: WbsNode[] = [expectedServiceNode];
        expect(updateWbsTagsSpy).toHaveBeenCalledWith(expectedWbsTagsForUpdate, customerForestId, treeId);
        expect(window.console.error).not.toHaveBeenCalled();
      });
    });

    it('should show a toaster and log it to console when service response is OK and no nodes', () => {
      const customerForestId = 'Mep_customer_forest';
      const treeId = 'treeId1';
      const wbsNode: WbsNode = <WbsNode>{
        forestId: customerForestId,
        treeId: treeId,
        id: null,
        nodeName: 'nodeName',
        deleted: false,
      };
      const nodeId = '1235-5467';
      const expectedNode = wbsNode;
      expectedNode.id = nodeId;

      const serviceResponse: WbsNode[] = [];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(serviceResponse));

      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = jest.spyOn(toasterService, 'error');

      actions$ = hot('a', { a: WbsActions.createNode({ node: wbsNode }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to add tag';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      jest.spyOn(window.console, 'error').mockReturnValue((<any>{ error: 'Error' }) as any);

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
      expect(window.console.error).toHaveBeenCalled();
    });

    it('should show a toaster and log it to console when service response is not OK', () => {
      const serviceResponse: TC.ServiceResponse<NodeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(throwError(serviceResponse));

      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = jest.spyOn(toasterService, 'error');

      actions$ = hot('a', { a: WbsActions.createNode({ node: <any>{} }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to add tag';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      jest.spyOn(window.console, 'error').mockReturnValue((<any>{ error: 'Error' }) as any);

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
      expect(window.console.error).toHaveBeenCalled();
    });

    it('should show a toaster and log it to console when service throws an Error', () => {
      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(throwError({ error: 400 }));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = jest.spyOn(toasterService, 'error');

      actions$ = hot('a', { a: WbsActions.createNode({ node: <any>{} }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to add tag';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      jest.spyOn(window.console, 'error').mockReturnValue((<any>{ error: 'Error' }) as any);

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
      expect(window.console.error).toHaveBeenCalled();
    });
  });

  it('should return checkExistingCustomerTrees action with forestId and referenceTreeIdNameList on setCustomerForest', () => {
    const referenceTree = { treeId: '1', treeName: 'tree' };
    actions$ = hot('a', {
      a: WbsActions.setCustomerForest({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
    });

    const effects = TestBed.inject(WbsEffects);

    expect(effects.checkExistingCustomerTrees$).toBeObservable(
      hot('a', {
        a: WbsActions.checkExistingCustomerTrees({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
      })
    );
  });

  describe('setOrCreateCustomerTrees$', () => {
    it('should return a setCustomerTrees action with the customerTrees when all the reference trees exist on checkExistingCustomerTrees', () => {
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: '1', treeName: 'testTree1' };
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{
        id: '1',
        name: 'testTree1',
      };
      const treeListResponse: WbsTreeResponse[] = [
        <WbsTreeResponse>{
          id: '1',
          name: 'testTree1',
        },
      ];

      jest.spyOn(wbsServiceStub, 'getCategory').mockReturnValue(of(treeResponse));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: HcuiWbsEvents.setCustomerTrees({ customerTrees: treeListResponse }) })
      );
      expect(wbsServiceStub.getCategory).toHaveBeenCalledTimes(1);
    });

    it('should return a createAdditionalTreesForForest action with the trees to create and forest when reference trees do not exist', () => {
      const customerId = 'test_customerId';
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
        of(<any>{
          tenant: customerId,
        })
      );

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{
        id: referenceTree.treeId,
      };
      jest.spyOn(wbsServiceStub, 'getCategory').mockReturnValueOnce(of(treeResponse)).mockReturnValueOnce(of(null));

      const referenceTreeToCreate = { treeId: 'testTree2', treeName: 'Tree 2' };
      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: [referenceTree, referenceTreeToCreate],
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', {
          a: WbsActions.createAdditionalTreesForForest({
            forestId: 'forestId',
            referenceTreeIdNameList: [referenceTreeToCreate],
            customerId: customerId,
            existingTrees: [treeResponse],
          }),
        })
      );
      expect(wbsServiceStub.getCategory).toHaveBeenCalledTimes(2);
    });

    it('should return wbsSetupError when there is an error from wbs service on list trees', () => {
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );
      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: [{ treeId: '1', treeName: 'tree' }],
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'getCategory').mockReturnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to list Work Breakdown categories';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should display "Work Breakdown" tree if it already exists', () => {
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: '1', treeName: 'testTree1' };
      const workBreakdownTree = { treeId: '2', treeName: 'Work Breakdown' };
      const referenceTreeIdNameList = [referenceTree, workBreakdownTree];
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{
        id: '1',
        name: 'testTree1',
      };
      const workBreakdownTreeResponse: WbsTreeResponse = <WbsTreeResponse>{
        id: '2',
        name: 'Work Breakdown',
      };

      const treeListResponse: WbsTreeResponse[] = [treeResponse, workBreakdownTreeResponse];

      jest
        .spyOn(wbsServiceStub, 'getCategory')
        .mockReturnValueOnce(of(treeResponse))
        .mockReturnValueOnce(of(workBreakdownTreeResponse));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: HcuiWbsEvents.setCustomerTrees({ customerTrees: treeListResponse }) })
      );
      expect(wbsServiceStub.getCategory).toHaveBeenCalledTimes(2);
    });

    it('should not display the "Work Breakdown" tree if it did not exist', () => {
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: '1', treeName: 'testTree1' };
      const workBreakdownTree = { treeId: '2', treeName: 'Work Breakdown' };
      const referenceTreeIdNameList = [referenceTree, workBreakdownTree];
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{
        id: '1',
        name: 'testTree1',
      };

      const treeListResponse: WbsTreeResponse[] = [treeResponse];

      jest.spyOn(wbsServiceStub, 'getCategory').mockReturnValueOnce(of(treeResponse)).mockReturnValueOnce(of(null));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: HcuiWbsEvents.setCustomerTrees({ customerTrees: treeListResponse }) })
      );
      expect(wbsServiceStub.getCategory).toHaveBeenCalledTimes(2);
    });
  });

  describe('createAdditionalTreesForForest$', () => {
    it('should return a createAdditionalTreesForForestSuccess action with the trees that were created', () => {
      const wbsServiceStub = TestBed.inject(WbsService);

      const referenceTrees = [
        { treeId: 'testTree1', treeName: 'Tree 1' },
        { treeId: 'testTree2', treeName: 'Tree 2' },
      ];

      const treesResponse: WbsTreeResponse[] = [
        <WbsTreeResponse>{
          id: referenceTrees[0].treeId,
        },
        <WbsTreeResponse>{
          id: referenceTrees[1].treeId,
        },
      ];

      const serviceSpy = jest.spyOn(wbsServiceStub, 'createCategories').mockReturnValueOnce(of(treesResponse));

      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: 'forestId',
          referenceTreeIdNameList: referenceTrees,
          customerId: 'test_customerId',
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createAdditionalTreesForForest$).toBeObservable(
        hot('a', {
          a: HcuiWbsEvents.createAdditionalTreesForForestSuccess({
            customerTrees: treesResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should return wbsSetupError when there is an error from wbs service on create trees', () => {
      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: 'forestId',
          referenceTreeIdNameList: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
          customerId: 'test_customerId',
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'createCategories').mockReturnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to create additional Work Breakdown categories';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createAdditionalTreesForForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should return checkExistingCustomerTrees action when there is an error with retry on true', () => {
      const forestId = 'forestId';
      const referenceTreeIdNameList = [{ treeId: 'testTree1', treeName: 'Tree 1' }];
      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: forestId,
          referenceTreeIdNameList: referenceTreeIdNameList,
          customerId: 'test_customerId',
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'createCategories').mockReturnValue(cold('#', {}, { retry: true }));

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createAdditionalTreesForForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkExistingCustomerTrees({
            forestId: forestId,
            referenceTreeIdNameList: referenceTreeIdNameList,
          }),
        })
      );
    });
  });

  describe('checkAdditionalTreesForForest$', () => {
    it('should return createAdditionalTreesForForest action when there are additional trees to create on checkAdditionalTreesForForest payload', () => {
      const customerId = 'test_customerId';
      jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
        of(<any>{
          tenant: customerId,
        })
      );

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const forestId = 'forestId';
      const additionalTrees = [{ treeId: 'testTree1', treeName: 'Tree 1' }];
      jest.spyOn(wbsFacade, 'customerForestId$', 'get').mockReturnValue(of(forestId));
      jest.spyOn(wbsFacade, 'additionalTreesToCreate$', 'get').mockReturnValue(of(additionalTrees));
      actions$ = hot('a', {
        a: WbsActions.checkAdditionalTreesForForest({
          forestId: 'forestId',
          existingTrees: [],
          additionalTreeIdNameList: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAdditionalTreesForForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createAdditionalTreesForForest({
            forestId: forestId,
            referenceTreeIdNameList: additionalTrees,
            customerId: customerId,
          }),
        })
      );
    });

    const treeCases = [
      {
        additionalTrees: [],
      },
      {
        additionalTrees: null,
      },
    ];
    treeCases.forEach((testData) => {
      it('should return additionalTreesForForestChecked action when there are no additional trees to create on checkAdditionalTreesForForest payload', () => {
        jest.spyOn(applicationSettingsApi, 'applicationSettings$', 'get').mockReturnValue(
          of(<any>{
            tenant: 'test_customerId',
          })
        );

        const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
        const forestId = 'forestId';
        jest.spyOn(wbsFacade, 'customerForestId$', 'get').mockReturnValue(of(forestId));
        jest.spyOn(wbsFacade, 'additionalTreesToCreate$', 'get').mockReturnValue(of(testData.additionalTrees));
        actions$ = hot('a', {
          a: WbsActions.checkAdditionalTreesForForest({
            forestId: 'forestId',
            existingTrees: [],
            additionalTreeIdNameList: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
          }),
        });

        const effects = TestBed.inject(WbsEffects);

        expect(effects.checkAdditionalTreesForForest$).toBeObservable(
          hot('a', { a: HcuiWbsEvents.additionalTreesForForestChecked() })
        );
      });
    });
  });

  describe('checkAndCreateCustomerWbsForest$', () => {
    it('should return updateWbsForestAndTrees action when trees are available for the customer forest', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree1 = { treeId: 'testTree1', treeName: 'Tree 1' };
      const referenceTree2 = { treeId: 'testTree2', treeName: 'Tree 2' };
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{
        id: referenceTree1.treeId,
      };

      jest.spyOn(wbsServiceStub, 'getCategory').mockReturnValueOnce(of(treeResponse)).mockReturnValueOnce(of(null));

      const customerId = '1234';
      const referenceTreeIdNameList = [referenceTree1, referenceTree2];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);

      const forestId = `MepWbsCustomerForest_${customerId}_${environmentType}`;
      const existingTrees = [
        <any>{
          id: referenceTree1.treeId,
          forestId: forestId,
        },
      ];
      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkAdditionalTreesForForest({
            forestId: forestId,
            existingTrees: existingTrees,
            additionalTreeIdNameList: [referenceTree2],
          }),
        })
      );
    });

    it('should return createCustomerWbsForest action when no tree is available for the customer forest', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{};

      jest.spyOn(wbsServiceStub, 'getCategory').mockReturnValueOnce(of(treeResponse));

      const customerId = '1234';
      const referenceTreeIdNameList = [<any>{}];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createCustomerWbsForest({
            customerId: customerId,
            referenceTreeIdNameList: referenceTreeIdNameList,
          }),
        })
      );
    });

    it('should exclude "Work Breakdown" tree', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const workBreakDownTree = { treeId: 'WorkBreakdownId', treeName: 'Work Breakdown' };

      jest.spyOn(wbsServiceStub, 'getCategory').mockReturnValue(of(null));

      const customerId = '1234';
      const referenceTreeIdNameList = [referenceTree, workBreakDownTree];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);

      const forestId = `MepWbsCustomerForest_${customerId}_${environmentType}`;
      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkAdditionalTreesForForest({
            forestId: forestId,
            existingTrees: [],
            additionalTreeIdNameList: [referenceTree],
          }),
        })
      );
    });

    it('should return wbsSetupError when there is an error from wbs service on get category', () => {
      const customerId = '1234';
      const referenceTreeIdNameList = [<any>{}];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'getCategory').mockReturnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to list Work Breakdown categories';
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });
  });

  describe('bulkUpdateNodes$', () => {
    it('should return bulkUpdateNodesSuccess action with empty defaultDeletedNodes payload when no copy of the default node exists', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([]));

      const wbsTags: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
          isDefaultNodeCopy: false,
        },
      ];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: wbsTags,
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
    });

    it('should return bulkUpdateNodesSuccess action with defaultDeletedNodes payload when copies of the default nodes should be created', () => {
      const existingDefaultTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagIdDefaultEx',
        nodeName: 'tag default ex',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([existingDefaultTag]));

      const defaultTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagIdDefault',
        nodeName: 'tag default',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagId',
        nodeName: 'tag 1',
        deleted: false,
        isDefaultNodeCopy: false,
      };

      const wbsTags: WbsNode[] = [wbsTag, defaultTag, existingDefaultTag];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: wbsTag.forestId,
          treeId: wbsTag.treeId,
          id: wbsTag.id,
          nodeName: wbsTag.nodeName,
        },
        <WbsNode>{
          forestId: defaultTag.forestId,
          treeId: defaultTag.treeId,
          id: defaultTag.id,
          nodeName: defaultTag.nodeName,
          isDefaultNodeCopy: defaultTag.isDefaultNodeCopy,
        },
        <WbsNode>{
          forestId: existingDefaultTag.forestId,
          treeId: existingDefaultTag.treeId,
          id: existingDefaultTag.id,
          nodeName: existingDefaultTag.nodeName,
          deleted: existingDefaultTag.deleted,
          isDefaultNodeCopy: defaultTag.isDefaultNodeCopy,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedDefaultNode = { ...defaultTag };
      expectedDefaultNode.deleted = true;
      const expectedDefaultDeletedNodes: WbsNode[] = [expectedDefaultNode];
      const expectedWbsNodes: WbsNode[] = [wbsTag, expectedDefaultNode, existingDefaultTag];

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: expectedWbsNodes,
            defaultDeletedNodes: expectedDefaultDeletedNodes,
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
    });

    it('should return bulkUpdateNodesSuccess action with empty defaultDeletedNodes payload when copies of the default nodes should be updated', () => {
      const defaultTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagIdDefault',
        nodeName: 'tag default',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([defaultTag]));

      const wbsTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagId',
        nodeName: 'tag 1',
        deleted: false,
        isDefaultNodeCopy: false,
      };

      const defaultNodeUpdated = { ...defaultTag };
      defaultNodeUpdated.deleted = true;

      const wbsTags: WbsNode[] = [wbsTag, defaultNodeUpdated];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: wbsTag.forestId,
          treeId: wbsTag.treeId,
          id: wbsTag.id,
          nodeName: wbsTag.nodeName,
        },
        <WbsNode>{
          forestId: defaultNodeUpdated.forestId,
          treeId: defaultNodeUpdated.treeId,
          id: defaultNodeUpdated.id,
          nodeName: defaultNodeUpdated.nodeName,
          deleted: defaultNodeUpdated.deleted,
          isDefaultNodeCopy: defaultNodeUpdated.isDefaultNodeCopy,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedWbsTags: WbsNode[] = [wbsTag, defaultNodeUpdated];

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: expectedWbsTags,
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
    });

    it('should show a toaster with fail to add and log it in console when service throws an Error', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([]));

      const wbsTags: WbsNode[] = [
        {
          forestId: null,
          treeId: null,
          id: 'tagId',
          nodeName: 'tagName',
          deleted: false,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(throwError({ error: 400 }));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = jest.spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: null, treeId: null }),
      });

      const fakeError = 'Failed to add tag';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsTags }) })
      );

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should show a toaster with fail to delete and log it in console when service throws an Error', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([]));

      const wbsTags: WbsNode[] = [
        {
          forestId: null,
          treeId: null,
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(throwError({ error: 400 }));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = jest.spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: null, treeId: null }),
      });

      const fakeError = 'Failed to delete tag';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsTags }) })
      );

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should carry isReorder and orderKey through to the success action for a reorder-only bulk update', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([]));

      const wbsTags: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          deleted: false,
          orderKey: 1.5,
        },
      ];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          orderKey: 1.5,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId', isReorder: true }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: [
              {
                ...wbsTags[0],
                isDefaultNodeCopy: false,
              },
            ],
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
            isReorder: true,
          }),
        })
      );

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
    });

    it('should show a distinct reorder-failure toaster and dispatch bulkUpdateNodesFailure with isReorder set when a reorder save fails (AC6)', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'defaultNodeCopies$', 'get').mockReturnValue(of([]));

      const wbsTags: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          deleted: false,
          orderKey: 1.5,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(throwError({ error: 400 }));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = jest.spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId', isReorder: true }),
      });

      const fakeError = 'Failed to reorder tag';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsTags, isReorder: true }) })
      );

      expect(translocoService.translate).toHaveBeenCalledWith('workBreakdownStructure.workBreakdownData.reorderTagFail');
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });
  });

  describe('reorderTag$', () => {
    function setWbsNodes(wbsNodes: WbsNode[]) {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      jest.spyOn(wbsFacade, 'wbsNodes$', 'get').mockReturnValue(of(wbsNodes));
    }

    it('should compute the midpoint orderKey when moved between two neighbors', () => {
      setWbsNodes([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 1 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 2 },
        <any>{ id: 'c', nodeName: 'c', treeId: 't1', forestId: 'f1', orderKey: 3 },
      ]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'c',
          lowerBoundKey: 'a',
          upperBoundKey: 'b',
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodes({
            nodes: [expect.objectContaining({ id: 'c', orderKey: 1.5 })],
            forestId: 'f1',
            treeId: 't1',
            isReorder: true,
          }),
        })
      );
    });

    it('should compute the top-boundary orderKey when moved to the top of the list', () => {
      setWbsNodes([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 2 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 4 },
      ]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'b',
          lowerBoundKey: null,
          upperBoundKey: 'a',
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodes({
            nodes: [expect.objectContaining({ id: 'b', orderKey: 1 })],
            forestId: 'f1',
            treeId: 't1',
            isReorder: true,
          }),
        })
      );
    });

    it('should compute the bottom-boundary orderKey when moved to the bottom of the list', () => {
      setWbsNodes([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 2 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 4 },
      ]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'a',
          lowerBoundKey: 'b',
          upperBoundKey: null,
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodes({
            nodes: [expect.objectContaining({ id: 'a', orderKey: 5 })],
            forestId: 'f1',
            treeId: 't1',
            isReorder: true,
          }),
        })
      );
    });

    it('should materialize a whole-number baseline for every tag when the category has never been reordered', () => {
      setWbsNodes([
        <any>{ id: 'a', nodeName: 'bbb', treeId: 't1', forestId: 'f1' },
        <any>{ id: 'b', nodeName: 'aaa', treeId: 't1', forestId: 'f1' },
      ]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'a',
          lowerBoundKey: 'b',
          upperBoundKey: null,
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodes({
            nodes: [
              expect.objectContaining({ id: 'b', orderKey: 1 }),
              expect.objectContaining({ id: 'a', orderKey: 2 }),
            ],
            forestId: 'f1',
            treeId: 't1',
            isReorder: true,
          }),
        })
      );
    });

    it('should default to orderKey 1 when the category has no other tags', () => {
      setWbsNodes([<any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1' }]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'a',
          lowerBoundKey: null,
          upperBoundKey: null,
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodes({
            nodes: [expect.objectContaining({ id: 'a', orderKey: 1 })],
            forestId: 'f1',
            treeId: 't1',
            isReorder: true,
          }),
        })
      );
    });

    it('should rebalance the whole category to a whole-number baseline when the new neighbors are within the rebalance threshold', () => {
      setWbsNodes([
        <any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 1 },
        <any>{ id: 'b', nodeName: 'b', treeId: 't1', forestId: 'f1', orderKey: 1.0000005 },
        <any>{ id: 'c', nodeName: 'c', treeId: 't1', forestId: 'f1', orderKey: 10 },
      ]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'c',
          lowerBoundKey: 'a',
          upperBoundKey: 'b',
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodes({
            nodes: [
              expect.objectContaining({ id: 'a', orderKey: 1 }),
              expect.objectContaining({ id: 'b', orderKey: 2 }),
              expect.objectContaining({ id: 'c', orderKey: 1.5 }),
            ],
            forestId: 'f1',
            treeId: 't1',
            isReorder: true,
          }),
        })
      );
    });

    it('should not emit an action when the moved item cannot be found', () => {
      setWbsNodes([<any>{ id: 'a', nodeName: 'a', treeId: 't1', forestId: 'f1', orderKey: 1 }]);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'unknown',
          lowerBoundKey: null,
          upperBoundKey: null,
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(cold('-'));
    });

    it('should not emit an action when there are no nodes to reorder', () => {
      setWbsNodes(null);

      actions$ = hot('a', {
        a: WbsActions.reorderTag({
          itemToMoveId: 'a',
          lowerBoundKey: null,
          upperBoundKey: null,
          forestId: 'f1',
          treeId: 't1',
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.reorderTag$).toBeObservable(cold('-'));
    });
  });

  describe('bulkUpdateNodesSuccess$', () => {
    it('should call bulkUpdateDefaultNodes with defaultDeletedNodes payload', () => {
      const forestId = 'customerForestId';
      const treeId = 'treeId1';
      const defaultDeletedNodes: WbsNode[] = [
        {
          forestId: forestId,
          treeId: treeId,
          id: 'nodeIdDefault1',
          nodeName: 'node default 1',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodesSuccess({
          nodes: [],
          defaultDeletedNodes: defaultDeletedNodes,
          forestId: forestId,
          treeId: treeId,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodesSuccess$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateDefaultNodes({
            defaultDeletedNodes: defaultDeletedNodes,
            forestId: forestId,
            treeId: treeId,
          }),
        })
      );
    });
  });

  describe('bulkUpdateDefaultNodes$', () => {
    it('should call bulkUpdateNodes when defaultDeletedNodes has elements and return bulkUpdateDefaultNodesSuccess action', () => {
      const customerForestId = 'Mep_customer_forest';
      const treeId = 'treeId1';
      const wbsTag1: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'tagIdDefault1',
        nodeName: 'tag default 1',
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsTag2: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'tagIdDefault2',
        nodeName: 'tag default 2',
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsTag3: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'tagIdDefault3',
        nodeName: 'tag default 3',
      };

      const defaultDeletedTags: WbsNode[] = [wbsTag1, wbsTag2, wbsTag3];

      const expectedWbsTag1 = <WbsNode>{
        forestId: wbsTag1.forestId,
        treeId: wbsTag1.treeId,
        id: wbsTag1.id,
        nodeName: wbsTag1.nodeName,
        deleted: wbsTag1.deleted,
        isDefaultNodeCopy: wbsTag1.isDefaultNodeCopy,
      };
      const expectedWbsTag2 = <WbsNode>{
        forestId: wbsTag2.forestId,
        treeId: wbsTag2.treeId,
        id: wbsTag2.id,
        nodeName: wbsTag2.nodeName,
        deleted: wbsTag2.deleted,
        isDefaultNodeCopy: wbsTag2.isDefaultNodeCopy,
      };
      const expectedWbsTag3 = <WbsNode>{
        forestId: wbsTag3.forestId,
        treeId: wbsTag3.treeId,
        id: wbsTag3.id,
        nodeName: wbsTag3.nodeName,
      };

      const serviceResponse: WbsNode[] = [expectedWbsTag1, expectedWbsTag2, expectedWbsTag3];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: defaultDeletedTags,
          forestId: customerForestId,
          treeId: treeId,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedTagWithNoMetadata: WbsNode = { ...wbsTag3 };
      expectedTagWithNoMetadata.deleted = false;
      expectedTagWithNoMetadata.isDefaultNodeCopy = false;
      const expectedTags: WbsNode[] = [wbsTag1, wbsTag2, expectedTagWithNoMetadata];

      expect(effects.bulkUpdateDefaultNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateDefaultNodesSuccess({
            nodes: expectedTags,
          }),
        })
      );

      const expectedWbsTagsForUpdate: WbsNode[] = [wbsTag1, wbsTag2, wbsTag3];
      expect(updateWbsTagsSpy).toHaveBeenCalledWith(expectedWbsTagsForUpdate, customerForestId, treeId);
    });

    const treeCases = [
      {
        defaultDeletedNodes: [],
      },
      {
        defaultDeletedNodes: null,
      },
    ];
    treeCases.forEach((testData) => {
      it('should return noDefaultNodeToUpdate action when the defaultDeletedNodes is undefined or empty', () => {
        actions$ = hot('a', {
          a: WbsActions.bulkUpdateDefaultNodes({
            defaultDeletedNodes: testData.defaultDeletedNodes,
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        });

        effects = TestBed.inject(WbsEffects);

        expect(effects.bulkUpdateDefaultNodes$).toBeObservable(
          hot('a', {
            a: WbsActions.noDefaultNodeToUpdate(),
          })
        );
      });
    });

    it('should throw an Error when service response is not OK', () => {
      const customerForestId = 'Mep_customer_forest';

      const treeId = 'treeId1';
      const defaultDeletedTags: WbsNode[] = [
        {
          forestId: customerForestId,
          treeId: treeId,
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const error = <any>{
        message: 'Failed to update Work Breakdown data',
        status: 400,
      };
      const wbsService = TestBed.inject(WbsService);
      jest.spyOn(wbsService, 'updateWbsTags').mockReturnValue(throwError(error));

      const mepToastService = TestBed.inject(MepToastService);
      const mepToastServiceSpy = jest.spyOn(mepToastService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: defaultDeletedTags,
          forestId: customerForestId,
          treeId: treeId,
        }),
      });

      const fakeError = 'Failed to update Work Breakdown data';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateDefaultNodes$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(wbsService.updateWbsTags).toHaveBeenCalledTimes(1);
      expect(mepToastServiceSpy).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });
  });
});
