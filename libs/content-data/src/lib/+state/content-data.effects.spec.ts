import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { ContentDataEffects } from './content-data.effects';
import { LoadContentData, ContentDataLoaded } from './content-data.actions';

describe('ContentDataEffects', () => {
  let actions: Observable<any>;
  let effects: ContentDataEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [ContentDataEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(ContentDataEffects);
  });

  describe('loadContentData$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadContentData() });
      expect(effects.loadContentData$).toBeObservable(hot('-a-|', { a: new ContentDataLoaded([]) }));
    });
  });
});
