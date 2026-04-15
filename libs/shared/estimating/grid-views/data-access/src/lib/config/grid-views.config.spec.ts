import { TestBed } from '@angular/core/testing';

import { GRID_VIEWS_CONFIG } from './grid-views.config';

describe('GRID_VIEWS_CONFIG', () => {
  it('should default saveScope to estimate', () => {
    TestBed.configureTestingModule({});

    const config = TestBed.inject(GRID_VIEWS_CONFIG);

    expect(config).toEqual({ saveScope: 'estimate' });
  });
});
