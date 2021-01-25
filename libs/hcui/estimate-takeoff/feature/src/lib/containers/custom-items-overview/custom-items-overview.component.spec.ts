import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { CustomItemsOverviewComponent } from './custom-items-overview.component';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

describe('CustomItemsOverviewComponent', () => {
  let component: CustomItemsOverviewComponent;
  let fixture: ComponentFixture<CustomItemsOverviewComponent>;

  const stateServiceStub: StateService = <any>{
    addEstimateLineItem() {},
    prepareWbsNodeCreation() {},
    wbsLastCreatedNode$: EMPTY,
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

  it('onCustomItemFormSubmit() should call only prepareWbsNodeCreation() when wbsLastCreatedNode$ is null', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const addEstimateLineItemSpy = spyOn(stateService, 'addEstimateLineItem');

    stateService.wbsLastCreatedNode$ = of(null);

    const nodeName = 'newNode';
    const estimateItem = <EstimateLineItem>{
      wbsNodes: [<any>{ nodeId: null, nodeName: nodeName }],
    };

    component.onCustomItemFormSubmit(estimateItem);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(nodeName);
    expect(addEstimateLineItemSpy).not.toHaveBeenCalled();
  });

  it('onCustomItemFormSubmit() should call prepareWbsNodeCreation() and addEstimateLineItem() when wbs.nodeId is null', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const addEstimateLineItemSpy = spyOn(stateService, 'addEstimateLineItem');

    const createdNode: WbsNode = { nodeId: 'nodeId', nodeName: 'name', treeId: 'treeId', forestId: 'forestId' };
    stateService.wbsLastCreatedNode$ = of(createdNode);

    const nodeName = 'newNode';
    const estimateItem = <EstimateLineItem>{
      wbsNodes: [<any>{ nodeId: null, nodeName: nodeName }],
    };

    component.onCustomItemFormSubmit(estimateItem);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(nodeName);
    estimateItem.wbsNodes = [createdNode];
    expect(addEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
  });

  it('onCustomItemFormSubmit() should call only addEstimateLineItem() when wbs.nodeId is defined (node already exists)', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    const addEstimateLineItemSpy = spyOn(stateService, 'addEstimateLineItem');

    const estimateItem = <EstimateLineItem>{
      wbsNodes: [<any>{ nodeId: '0000-123fd-123sdfs-32131', nodeName: 'newNode' }],
    };

    component.onCustomItemFormSubmit(estimateItem);

    expect(addEstimateLineItemSpy).toHaveBeenCalledTimes(1);
    expect(addEstimateLineItemSpy).toHaveBeenCalledWith(estimateItem);
    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
  });
});
