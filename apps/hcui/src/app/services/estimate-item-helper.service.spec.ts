import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { of } from 'rxjs';
import { EstimateItemHelper } from './estimate-item-helper.service';

describe('EstimateLineItemHelper', () => {
  beforeEach(() => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      createLineItem() {},
    };

    const wbsFacadeStub: WbsFacade = <any>{
      lastCreatedNode$: of(),
      get defaultNodeCopies$() {
        return of([]);
      },
      get activeWbsNodes$() {
        return of([]);
      },
      prepareNodeCreation() {},
      setLastUserWbsNode() {},
      bulkUpdateNodes() {},
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      featureWBS$: of(true),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateItemHelper,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
    expect(service).toBeTruthy();
  });

  it('addEstimateItem() should call only prepareWbsNodeCreation() when wbsLastCreatedNode$ is null and featureWbs is true', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');
    licenseFacade.featureWBS$ = of(true);
    wbsFacade.lastCreatedNode$ = of(null);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
  });

  it('addEstimateItem() should call prepareWbsNodeCreation() and createEstimateLineItem() when nodeId is null and featureWbs is true', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');
    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const createdNode: WbsNode = {
      id: 'nodeId',
      nodeName: selectedNode.nodeName,
      treeId: '44-231-treeId',
      forestId: 'forestId',
    };

    wbsFacade.lastCreatedNode$ = of(createdNode);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '887', wbsMetadata: {} };

    const toReturnItem = estimateItem;
    toReturnItem.id = '9999';

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
    expect(estimateItem.wbsMetadata).not.toBeNull();
    expect(estimateItem.wbsMetadata['workBreakdown1']).toEqual({
      nodeId: createdNode.id,
      forestId: createdNode.forestId,
      treeId: createdNode.treeId,
    });
    expect(estimateItem.workBreakdown1).toEqual(selectedNode.nodeName);
  });

  it('addEstimateItem() should call only createLineItem() when featureWbs is false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createLineItem');
    licenseFacade.featureWBS$ = of(false);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, <any>{});

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
  });

  it('addEstimateItem() should call setLastUserWbsNode and createLineItem() when featureWbs is true and node id and node nodeName are null ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');
    const setLastUserWbsNodeSpy = spyOn(wbsFacade, 'setLastUserWbsNode');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createLineItem');
    licenseFacade.featureWBS$ = of(true);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const node: WbsNode = <any>{
      id: null,
      nodeName: null,
    };

    estimateItemHelper.addEstimateItem(estimateItem, node);

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(setLastUserWbsNodeSpy).toHaveBeenCalledWith(null);
  });

  it('addEstimateItem() should call createLineItem() when featureWbs is true and node exists ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createLineItem');
    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    wbsFacade.lastCreatedNode$ = of(null);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(estimateItem.wbsMetadata).not.toBeNull();
    expect(estimateItem.wbsMetadata['workBreakdown1']).toEqual({
      nodeId: selectedNode.id,
      forestId: selectedNode.forestId,
      treeId: selectedNode.treeId,
    });
    expect(estimateItem.workBreakdown1).toEqual(selectedNode.nodeName);
  });

  it('addEstimateItem() should call createLineItem() when featureWbs is true, node exists and is an assembly item ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createLineItem');
    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    wbsFacade.lastCreatedNode$ = of(null);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{
      estimateId: '123',
      wbsMetadata: {},
      isAssembly: true,
      children: [<any>{ itemDescription: 'child item', drawingName: 'drawing' }],
    };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(estimateItem.wbsMetadata).not.toBeNull();
    expect(estimateItem.wbsMetadata['workBreakdown1']).toEqual({
      nodeId: selectedNode.id,
      forestId: selectedNode.forestId,
      treeId: selectedNode.treeId,
    });
    expect(estimateItem.workBreakdown1).toEqual(selectedNode.nodeName);
  });

  it('addEstimateItem() should call setLastUserWbsNode when featureWbs is true and node exists', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const setLastUserWbsNodeSpy = spyOn(wbsFacade, 'setLastUserWbsNode');

    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(setLastUserWbsNodeSpy).toHaveBeenCalledWith(selectedNode);
    expect(estimateItem.wbsMetadata).not.toBeNull();
    expect(estimateItem.wbsMetadata['workBreakdown1']).toEqual({
      nodeId: selectedNode.id,
      forestId: selectedNode.forestId,
      treeId: selectedNode.treeId,
    });
    expect(estimateItem.workBreakdown1).toEqual(selectedNode.nodeName);
  });

  describe('estimate line item with a default deleted node', () => {
    it('addEstimateItem() should call setLastUserWbsNode when featureWbs is true and node is a default deleted node', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const setLastUserWbsNodeSpy = spyOn(wbsFacade, 'setLastUserWbsNode');
      const nodeName = 'Sanitary Vent';
      const defaultNode: WbsNode = {
        id: '567',
        nodeName: nodeName,
        treeId: '1234',
        forestId: 'Default forest',
        deleted: false,
        isDefaultNodeCopy: false,
      };
      const defaultNodeCopy: WbsNode = {
        id: defaultNode.id,
        nodeName: nodeName,
        treeId: defaultNode.treeId,
        forestId: 'Customer forest',
        deleted: true,
        isDefaultNodeCopy: true,
      };
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([defaultNode, <any>{}]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNodeCopy, <any>{}]));

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureWBS$ = of(true);

      const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
      const selectedNode = <WbsNode>{ nodeName: nodeName };
      const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

      estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

      expect(setLastUserWbsNodeSpy).toHaveBeenCalledWith(defaultNode);
    });

    it('addEstimateItem() should call buildWbsMetadataForItems and populate the metadata with the default node details when featureWbs is true and node is a default deleted node', () => {
      const nodeName = 'Sanitary Vent';
      const defaultNode: WbsNode = {
        id: '567',
        nodeName: nodeName,
        treeId: '1234',
        forestId: 'Default forest',
        deleted: false,
        isDefaultNodeCopy: false,
      };
      const defaultNodeCopy: WbsNode = {
        id: defaultNode.id,
        nodeName: nodeName,
        treeId: defaultNode.treeId,
        forestId: 'Customer forest',
        deleted: true,
        isDefaultNodeCopy: true,
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([defaultNode, <any>{}]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNodeCopy, <any>{}]));

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureWBS$ = of(true);

      const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
      const selectedNode = <WbsNode>{ nodeName: nodeName };
      const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

      estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

      expect(estimateItem.wbsMetadata).not.toBeNull();
      expect(estimateItem.wbsMetadata['workBreakdown1']).toEqual({
        nodeId: defaultNode.id,
        forestId: defaultNode.forestId,
        treeId: defaultNode.treeId,
      });
      expect(estimateItem.workBreakdown1).toEqual(defaultNode.nodeName);
    });

    it('addEstimateItem() should call createLineItem when featureWbs is true and node is a default deleted node', () => {
      const nodeName = 'Sanitary Vent';
      const defaultNode: WbsNode = {
        id: '567',
        nodeName: nodeName,
        treeId: '1234',
        forestId: 'Default forest',
        deleted: false,
        isDefaultNodeCopy: false,
      };
      const defaultNodeCopy: WbsNode = {
        id: defaultNode.id,
        nodeName: nodeName,
        treeId: defaultNode.treeId,
        forestId: 'Customer forest',
        deleted: true,
        isDefaultNodeCopy: true,
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([defaultNode, <any>{}]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNodeCopy, <any>{}]));

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureWBS$ = of(true);

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const createLineItemSpy = spyOn(estimateTakeoffFacade, 'createLineItem');

      const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
      const selectedNode = <WbsNode>{ nodeName: nodeName };
      const estimateItem = <EstimateLineItem>{ id: '112', estimateId: '123', wbsMetadata: {} };

      estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

      const expectedEstimateItem: EstimateLineItem = <EstimateLineItem>{
        id: estimateItem.id,
        estimateId: estimateItem.estimateId,
        workBreakdown1: nodeName,
        wbsMetadata: <any>{
          ['workBreakdown1']: {
            nodeId: defaultNode.id,
            forestId: defaultNode.forestId,
            treeId: defaultNode.treeId,
          },
        },
      };
      expect(createLineItemSpy).toHaveBeenCalledWith(expectedEstimateItem);
    });

    it('addEstimateItem() should call bulkUpdateNodes with the default node copy when featureWbs is true and node is a default deleted node', () => {
      const nodeName = 'Sanitary Vent';
      const defaultNode: WbsNode = {
        id: '567',
        nodeName: nodeName,
        treeId: '1234',
        forestId: 'Default forest',
        deleted: false,
        isDefaultNodeCopy: false,
      };
      const defaultNodeCopy: WbsNode = {
        id: defaultNode.id,
        nodeName: nodeName,
        treeId: defaultNode.treeId,
        forestId: 'Customer forest',
        deleted: true,
        isDefaultNodeCopy: true,
      };
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([defaultNode, <any>{}]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNodeCopy, <any>{}]));
      const bulkUpdateNodesSpy = spyOn(wbsFacade, 'bulkUpdateNodes');

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureWBS$ = of(true);

      const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
      const selectedNode = <WbsNode>{ nodeName: nodeName };
      const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

      estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

      defaultNodeCopy.deleted = false;

      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(
        [defaultNodeCopy],
        defaultNodeCopy.forestId,
        defaultNodeCopy.treeId
      );
    });
  });
});
