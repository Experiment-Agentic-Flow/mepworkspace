import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserResolverService } from './user-resolver.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('UserResolverService', () => {
  const authenticateApiStub = <any>{
    userName$: of('smokey'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [],
      providers: [{ provide: AuthenticateApi, useFactory: () => authenticateApiStub }],
    }).compileComponents();
  });

  it('should be created', () => {
    const service: UserResolverService = TestBed.inject(UserResolverService);
    expect(service).toBeTruthy();
  });
});
