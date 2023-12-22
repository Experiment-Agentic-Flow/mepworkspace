import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { LinkLineItemOrchestratorEffects } from './link-lineitem-orchestrator.effects';

describe('LinkLineItemOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let effects: LinkLineItemOrchestratorEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LinkLineItemOrchestratorEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(LinkLineItemOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
