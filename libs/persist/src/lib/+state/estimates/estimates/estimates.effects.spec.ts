import { RestEstimateService } from './../estimatesservices/rest-estimate.service';
import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, getTestScheduler } from '@nrwl/nx/testing';

import { EstimatesEffects } from './estimates.effects';
import { LoadEstimates, EstimatesLoaded, EstimateCreated, CreateEstimate, EstimateSelected } from './estimates.actions';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService, Estimate } from '@hcworkspace/persist';
 
 
describe('EstimatesEffects', () => {
  let actions: Observable<any>;
  let effects: EstimatesEffects;
  let restEstimateServiceStub: RestEstimateService;

  beforeEach(() => {
    restEstimateServiceStub = <any>{
      createEstimate(estimate: Estimate) {}
    }

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule    
      ],
      providers: [
        { provide: RestEstimateService, useFactory: () => restEstimateServiceStub },
        EstimatesEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: PersistConfigService,
          useValue: {}}
      ]
    });

    effects = TestBed.get(EstimatesEffects);
  });

  describe('createEstimate$', () => {

    it('should emit actions for estimate created with the payload of the created estimate and estimate selected with the id of the created estimate', () => {
      const createdEstimateResponse = <any>{ id: 'estimate-id'};
      spyOn(restEstimateServiceStub, 'createEstimate').and.callFake((estimate)  => {
        //ensure call being made with expected params.
        if(estimate.id ===  'estimate-id') return of(createdEstimateResponse);
      });
     
      //mock hot observable stream containing a single action (a) which is to be handled by the effect.
      actions = hot('-a-|', { a: new CreateEstimate(<any>{ id: 'estimate-id'}) });
      
      const actionsEmitted = [];
      effects.createEstimate$.subscribe(action => actionsEmitted.push(action)
        , null
        , () => {
          expect(actionsEmitted[0]).toEqual(new EstimateCreated(createdEstimateResponse));
          expect(actionsEmitted[1]).toEqual(new EstimateSelected(createdEstimateResponse.id));
      });

      getTestScheduler().flush();
    });
  });

  //devnote: ignore til this is figured out
  xdescribe('loadEstimates$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadEstimates() });
      expect(effects.loadEstimates$).toBeObservable(
        hot('-a-|', { a: 
          new EstimatesLoaded(
             [
          {id: '',  
          name: '',
          isDeleted: false,
          systemOfMeasurement: '',
          projectId: '',
          estimateid: '',
          estimatorName: '',
          dueDate: new Date(),
          }
          // , {id: '',  
          // name: '',
          // createdDate: new Date(),
          // modifiedDate: new Date(),
          // isDeleted: false,
          // systemOfMeasurement: '',
          // projectId: '',
          // estimateid: '',
          // estimatorName: '',
          // dueDate: new Date(),
          // deletedDate: new Date() },
          // {id: '',  
          // name: '',
          // createdDate: new Date(),
          // modifiedDate: new Date(),
          // isDeleted: false,
          // systemOfMeasurement: '',
          // projectId: '',
          // estimateid: '',
          // estimatorName: '',
          // dueDate: new Date(),
          // deletedDate: new Date() }
       ]
        )
        }));
    });
  });
});
