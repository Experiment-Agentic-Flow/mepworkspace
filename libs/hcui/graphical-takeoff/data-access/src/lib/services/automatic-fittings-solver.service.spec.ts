/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { AutomaticFittingsSolverService } from './automatic-fittings-solver.service';

describe('Service: AutomaticFittingsSolver', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutomaticFittingsSolverService]
    });
  });

  it('should ...', inject([AutomaticFittingsSolverService], (service: AutomaticFittingsSolverService) => {
    expect(service).toBeTruthy();
  }));
});
