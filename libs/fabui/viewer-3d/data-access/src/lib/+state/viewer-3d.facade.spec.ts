import { TestBed } from '@angular/core/testing';

import { Viewer3DFacade } from './viewer-3d.facade';

describe('Viewer3DFacade', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    const facade = TestBed.inject(Viewer3DFacade);

    expect(facade).toBeTruthy();
  });
});
