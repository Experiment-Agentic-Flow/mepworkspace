import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { StateService } from 'libs/hcui/estimate-takeoff/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateLineItemHelper } from './estimate-line-item-helper.service';

describe('EstimateLineItemHelper', () => {
  beforeEach(() => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      createEstimateLineItem() {},
    };

    const stateServiceStub: StateService = <any>{
      featureWBS$: of(true),
      wbsLastCreatedNode$: of(),
      prepareWbsNodeCreation() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateLineItemHelper,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  });

  it('should be created', () => {
    const service: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);
    expect(service).toBeTruthy();
  });

  it('addEstimateItem() should call only prepareWbsNodeCreation() when wbsLastCreatedNode$ is null and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(true);
    stateService.wbsLastCreatedNode$ = of(null);

    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};

    estimateLineItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
  });

  it('addEstimateItem() should call prepareWbsNodeCreation() and createEstimateLineItem() when nodeId is null and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const createdNode: WbsNode = {
      id: 'nodeId',
      nodeName: selectedNode.nodeName,
      treeId: '44-231-treeId',
      forestId: 'forestId',
    };
    stateService.wbsLastCreatedNode$ = of(createdNode);

    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);
    const buildItemWbsMetadataSpy = spyOn(estimateLineItemHelper, 'buildItemWbsMetadata');

    const estimateItem = <EstimateLineItem>{ estimateId: '887', wbsMetadata: {} };

    const toReturnItem = estimateItem;
    toReturnItem.id = '9999';

    estimateLineItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
    expect(buildItemWbsMetadataSpy).toHaveBeenCalledWith(estimateItem, createdNode);
  });

  it('addEstimateItem() should call only createEstimateLineItem() when featureWbs is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    stateService.featureWBS$ = of(false);

    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateLineItemHelper.addEstimateItem(estimateItem, <any>{});

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
  });

  it('addEstimateItem() should call only createEstimateLineItem() when featureWbs is true and node id and node nodeName are null ', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    stateService.featureWBS$ = of(true);

    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const node: WbsNode = <any>{
      id: null,
      nodeName: null,
    };

    estimateLineItemHelper.addEstimateItem(estimateItem, node);

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
  });

  it('addEstimateItem() should call createEstimateLineItem() and buildItemWbsMetadata when featureWbs is true and node exists ', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createEstimateLineItemSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem');
    stateService.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    stateService.wbsLastCreatedNode$ = of(null);

    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);
    const buildItemWbsMetadataSpy = spyOn(estimateLineItemHelper, 'buildItemWbsMetadata');

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };

    estimateLineItemHelper.addEstimateItem(estimateItem, selectedNode);

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(createEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(buildItemWbsMetadataSpy).toHaveBeenCalledWith(estimateItem, selectedNode);
  });

  it('buildItemWbsMetadata() should build wbsMetadata ', () => {
    const TREE_KEY: string = 'mepwbsbase';
    const estimateLineItemHelper: EstimateLineItemHelper = TestBed.inject(EstimateLineItemHelper);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const node = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };

    estimateLineItemHelper.buildItemWbsMetadata(estimateItem, node);

    expect(estimateItem.wbsMetadata).not.toBeNull();
    expect(estimateItem[`${TREE_KEY}${node.treeId}`]).toEqual(node.nodeName);
  });
});
