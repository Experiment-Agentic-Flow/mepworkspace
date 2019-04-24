import { TestBed } from '@angular/core/testing';

import { CommandBrokerService } from './command-broker.service';

describe('CommandBrokerService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: CommandBrokerService = TestBed.get(CommandBrokerService);
    expect(service).toBeTruthy();
  });
});
