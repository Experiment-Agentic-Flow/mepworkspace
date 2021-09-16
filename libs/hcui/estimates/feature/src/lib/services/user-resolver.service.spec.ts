import { TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserResolverService } from './user-resolver.service';
import { StateService } from '../application-services/state.service';

describe('UserResolverService', () => {
  const stateServiceStub = <any> {
    userName$: of('smokey')
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [],
      declarations: [],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    })
      .compileComponents();
  }));

  it('should be created', () => {
    const service: UserResolverService = TestBed.inject(UserResolverService);
    expect(service).toBeTruthy();
  });
});
