import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';

import { PriceFileProcessingEffects } from './price-file-processing.effects';

describe('PriceFileProcessingEffects', () => {
  let actions: Observable<Action>;
  let effects: PriceFileProcessingEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [PriceFileProcessingEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(PriceFileProcessingEffects);
  });
});
