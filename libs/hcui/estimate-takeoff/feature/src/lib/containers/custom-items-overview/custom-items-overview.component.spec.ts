import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { CustomItemsOverviewComponent } from './custom-items-overview.component';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { using } from 'jasmine-test-cases';

describe('CustomItemsOverviewComponent', () => {
  let component: CustomItemsOverviewComponent;
  let fixture: ComponentFixture<CustomItemsOverviewComponent>;

  const stateServiceStub: StateService = <any>{
    addEstimateLineItem() {},
    prepareWbsNodeCreation() {},
    wbsLastCreatedNode$: EMPTY,
    featureWBS$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomItemsOverviewComponent],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCustomItemFormSubmit() should call only prepareWbsNodeCreation() when wbsLastCreatedNode$ is null and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const addEstimateLineItemSpy = spyOn(stateService, 'addEstimateLineItem');
    stateService.featureWBS$ = of(true);

    stateService.wbsLastCreatedNode$ = of(null);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};

    const eventOject = { estimateItem: estimateItem, node: selectedNode };
    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
    expect(addEstimateLineItemSpy).not.toHaveBeenCalled();
  });

  it('onCustomItemFormSubmit() should call prepareWbsNodeCreation() and addEstimateLineItem() when nodeId is null and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const addEstimateLineItemSpy = spyOn(stateService, 'addEstimateLineItem');
    stateService.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const createdNode: WbsNode = {
      id: 'nodeId',
      nodeName: selectedNode.nodeName,
      treeId: '44-231-treeId',
      forestId: 'forestId',
    };
    stateService.wbsLastCreatedNode$ = of(createdNode);

    const estimateItem = <EstimateLineItem>{ estimateId: '887', wbsMetadata: {} };
    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);

    estimateItem[`mepwbsbase${createdNode.treeId}`] = createdNode.nodeName;
    estimateItem.wbsMetadata = {};
    estimateItem.wbsMetadata[`mepwbsbase${createdNode.treeId}`] = {
      nodeId: createdNode.id,
      forestId: createdNode.forestId,
    };
    expect(addEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
  });

  using
    .cases([null, '1222-345'])
    .it(
      'onCustomItemFormSubmit() should call only addEstimateLineItem() when nodeId is null/defined and featureWbs is false',
      (nodeId) => {
        const stateService: StateService = TestBed.inject(StateService);
        const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
        const addEstimateLineItemSpy = spyOn(stateService, 'addEstimateLineItem');
        stateService.featureWBS$ = of(false);

        const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
        const selectedNode = <WbsNode>{ id: nodeId, nodeName: 'newNode' };
        const eventOject = { estimateItem: estimateItem, node: selectedNode };

        component.onCustomItemFormSubmit(eventOject);

        expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
        expect(addEstimateLineItemSpy).toHaveBeenCalledTimes(1);
        expect(addEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
      }
    );
});
