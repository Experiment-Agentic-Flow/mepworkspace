import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { StateService } from '../application-services/state.service';
import { WbsNodesResolverService } from './wbs-nodes-resolver.service';
import { using } from 'jasmine-test-cases';
import { TakeoffContentService } from './takeoff-content.service';
import { MockService } from 'ng-mocks';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('TakeoffContentService', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const stateServiceStub: StateService = <any>{
      selectedEstimateId$: of('estimate-id'),
      selectedDrawing$: of('drawing-id'),
      get contentProviders$() {
        return of();
      },
    };

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      isAddTakeoffItemSliderOpened$: EMPTY,
      isAssemblyDescriptionUniqueError$: of(false),
    });

    TestBed.configureTestingModule({
      providers: [
        TakeoffContentService,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffContentService);

    expect(subject).toBeTruthy();
  });

  fdescribe('prepareContentForTakeoff', () => {
    it('should select a content provider', () => {
      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'contentProviders$').and.returnValue(
        of(<any>[
          { id: '1', contentSearchConfig: { providerKey: 'first' } },
          { id: '2', contentSearchConfig: { providerKey: 'second' } },
        ])
      );

      const subject = TestBed.inject(TakeoffContentService);
      spyOn(subject, 'prepareContentForTakeoff');

 
    });
  });
});
