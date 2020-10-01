import { TestBed, async } from '@angular/core/testing';

import { UserResolverService } from './user-resolver.service';
import { AuthFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('UserResolverService', () => {

  const authFacadeStub = <any> {
    userName$: of('smokey')
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [  ],
      declarations: [  ],
      providers: [
        { provide: AuthFacade, useFactory: () => authFacadeStub }
      ]
    })
    .compileComponents();
  }));

  it('should be created', () => {
    const service: UserResolverService = TestBed.inject(UserResolverService);
    expect(service).toBeTruthy();
  });
});
