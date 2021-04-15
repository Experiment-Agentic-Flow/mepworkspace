import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { DirectCostsEffects } from './direct-costs.effects';

describe('DirectCostsEffects', () => {
  let actions: Observable<any>;
  let effects: DirectCostsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [DirectCostsEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(DirectCostsEffects);
  });
});
