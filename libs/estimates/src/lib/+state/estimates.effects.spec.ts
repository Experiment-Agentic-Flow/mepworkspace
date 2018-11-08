import { EstimatesConfigService } from './../config/services/estimates-config.service';
import { RestEstimateService } from '../../../../persist/src/lib/config/services/rest-estimate.service';
import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { EstimatesEffects } from './estimates.effects';
import { LoadEstimates, EstimatesLoaded } from './estimates.actions';
import { HttpClientTestingModule } from '@angular/common/http/testing';
 
 
describe('EstimatesEffects', () => {
  let actions: Observable<any>;
  let effects: EstimatesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule    
      ],
      providers: [
        RestEstimateService,
        EstimatesEffects,
        DataPersistence,
        provideMockActions(() => actions),
        { provide: EstimatesConfigService,
          useValue: {}}
      ]
    });

    effects = TestBed.get(EstimatesEffects);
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
          createdDate: new Date(),
          modifiedDate: new Date(),
          isDeleted: false,
          systemOfMeasurement: '',
          projectId: '',
          estimateid: '',
          estimatorName: '',
          dueDate: new Date(),
          deletedDate: new Date() }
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
