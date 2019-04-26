import { async, TestBed } from '@angular/core/testing';
import { CommandBrokerModule } from './command-broker.module';

describe('CommandBrokerModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CommandBrokerModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(CommandBrokerModule).toBeDefined();
  });
});
