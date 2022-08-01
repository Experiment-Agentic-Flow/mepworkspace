import { TakeoffOrchestratorFacade } from './takeoff-orchestrator.facade';
/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';

describe('Service: TakeoffOrchestrator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TakeoffOrchestratorFacade]
    });
  });

  it('should ...', inject([TakeoffOrchestratorFacade], (service: TakeoffOrchestratorFacade) => {
    expect(service).toBeTruthy();
  }));
});
