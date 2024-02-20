import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { UserResolverService } from './user-resolver.service';

describe('UserResolverService', () => {
  const stateServiceStub = <any>{
    userName$: of('smokey'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
    }).compileComponents();
  });

  it('should be created', () => {
    const service: UserResolverService = TestBed.inject(UserResolverService);
    expect(service).toBeTruthy();
  });
});
