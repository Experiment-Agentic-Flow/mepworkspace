import { TestBed } from '@angular/core/testing';
import { AgentNameService } from './agent-name.service';

describe('AgentNameService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        AgentNameService
      ],
    });
    
  });

  it('should be created', () => {
    const subject = TestBed.inject(AgentNameService);
    expect(subject).toBeTruthy();
  });

 
  it('should provide the Agent Name', () => {
    const subject = TestBed.inject(AgentNameService);

    subject.agentName.set('Test Agent');

    expect(subject.agentName()).toEqual('Test Agent');
  });
});