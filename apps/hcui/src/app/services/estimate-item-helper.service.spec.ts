import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { of } from 'rxjs';
import { EstimateItemHelper } from './estimate-item-helper.service';

describe('EstimateLineItemHelper', () => {
  beforeEach(() => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      createEstimateLineItem() {},
    };

    const wbsFacadeStub: WbsFacade = <any>{
        lastCreatedNode$: of(),
        prepareNodeCreation() {},
        setLastUserWbsNode() {}
    };

    const licenseFacadeStub: LicenseFacade = <any>{
        featureWBS$: of(true)
      };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateItemHelper,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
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
    const buildItemWbsMetadataSpy = spyOn(estimateItemHelper, 'buildItemWbsMetadata');

    const estimateItem = <EstimateLineItem>{ estimateId: '887', wbsMetadata: {} };

    const toReturnItem = estimateItem;
    toReturnItem.id = '9999';

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
    expect(buildItemWbsMetadataSpy).toHaveBeenCalledWith(estimateItem, createdNode);
  });

  it('addEstimateItem() should call only createEstimateLineItem() when featureWbs is false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    licenseFacade.featureWBS$ = of(false);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, <any>{});

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
  });

  it('addEstimateItem() should call setLastUserWbsNode and createEstimateLineItem() when featureWbs is true and node id and node nodeName are null ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');
    const setLastUserWbsNodeSpy = spyOn(wbsFacade, 'setLastUserWbsNode');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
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

  it('addEstimateItem() should call createEstimateLineItem() and buildItemWbsMetadata when featureWbs is true and node exists ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    wbsFacade.lastCreatedNode$ = of(null);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
    const buildItemWbsMetadataSpy = spyOn(estimateItemHelper, 'buildItemWbsMetadata');

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(buildItemWbsMetadataSpy).toHaveBeenCalledWith(estimateItem, selectedNode);
  });

  it('addEstimateItem() should call createEstimateLineItem() and buildWbsMetadataForAssemblyItems when featureWbs is true, node exists and is an assembly item ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    wbsFacade.lastCreatedNode$ = of(null);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
    const buildItemWbsMetadataSpy = spyOn(estimateItemHelper, 'buildItemWbsMetadata');

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {}, isAssembly: true, children: [<any>{ itemDescription: 'child item', drawingName: 'drawing' }] };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(buildItemWbsMetadataSpy).toHaveBeenCalledWith(estimateItem, selectedNode);
  });

  it('addEstimateItem() should call createEstimateLineItem() and buildItemWbsMetadata when featureWbs is true and node exists ', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const prepareNodeCreationSpy = spyOn(wbsFacade, 'prepareNodeCreation');

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    wbsFacade.lastCreatedNode$ = of(null);

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
    const buildItemWbsMetadataSpy = spyOn(estimateItemHelper, 'buildItemWbsMetadata');

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(buildItemWbsMetadataSpy).toHaveBeenCalledWith(estimateItem, selectedNode);
  });

  it('addEstimateItem() should call setLastUserWbsNode when featureWbs is true and node do not exists', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const setLastUserWbsNodeSpy = spyOn(wbsFacade, 'setLastUserWbsNode');

    licenseFacade.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: null, nodeName: null, treeId: 'tree11', forestId: 'forest22' };

    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(setLastUserWbsNodeSpy).toHaveBeenCalledWith(null);
  });

  it('buildItemWbsMetadata() should build wbsMetadata ', () => {
    const TREE_KEY: string = 'mepwbsbase';
    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const node = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };

    estimateItemHelper.buildItemWbsMetadata(estimateItem, node);

    expect(estimateItem.wbsMetadata).not.toBeNull();
    expect(estimateItem[`${TREE_KEY}${node.treeId}`]).toEqual(node.nodeName);
  });
});
