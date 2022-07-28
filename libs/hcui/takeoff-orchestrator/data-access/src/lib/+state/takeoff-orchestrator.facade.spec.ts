/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { TakeoffOrchestratorService } from './takeoff-orchestrator.service';

describe('Service: TakeoffOrchestrator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TakeoffOrchestratorService]
    });
  });

  it('should ...', inject([TakeoffOrchestratorService], (service: TakeoffOrchestratorService) => {
    expect(service).toBeTruthy();
  }));
});
