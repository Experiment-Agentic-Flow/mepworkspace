//
//import { TestBed, async } from '@angular/core/testing';

// import { Observable } from 'rxjs';

// import { provideMockActions } from '@ngrx/effects/testing';
// import { provideMockStore } from '@ngrx/store/testing';

// import { NxModule, DataPersistence } from '@nrwl/angular';
// import { hot } from '@nrwl/angular/testing';

// import { OrchestrationEffects } from './orchestration.effects';
// import * as OrchestrationActions from './orchestration.actions';

// describe('OrchestrationEffects', () => {
//   let actions: Observable<any>;
//   let effects: OrchestrationEffects;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [NxModule.forRoot()],
//       providers: [OrchestrationEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
//     });

//     effects = TestBed.get(OrchestrationEffects);
//   });

//   describe('loadOrchestration$', () => {
//     it('should work', () => {
//       actions = hot('-a-|', { a: OrchestrationActions.loadOrchestration() });

//       const expected = hot('-a-|', { a: OrchestrationActions.loadOrchestrationSuccess({ orchestration: [] }) });

//       expect(effects.loadOrchestration$).toBeObservable(expected);
//     });
//   });
// });
