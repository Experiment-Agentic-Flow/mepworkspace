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

    const stateServiceStub: StateService = <any> {
        featureWBS$: of(true),
        wbsLastCreatedNode$: of(),
        prepareWbsNodeCreation() {}
    }

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers:[ 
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

    estimateLineItemHelper.addEstimateItem(estimateItem, selectedNode );

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
  })
});
