import { TestBed } from "@angular/core/testing";
import { WbsStateApiService } from "./wbs-state.service";
import { AuthFacade } from "@hcworkspace/persist";
import { EMPTY, of } from "rxjs";


describe('WbsStateService', () => {
  const authFacadeStub = <any>{
    token$: EMPTY
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        WbsStateApiService,
        {
          provide: AuthFacade,
          useFactory: () => authFacadeStub
        }
      ]
    })
  );

  it('should return token$ from AuthFacade', () => {
    const authFacade: AuthFacade = TestBed.inject(AuthFacade);
    authFacade.token$ = of(<string>'testToken');

    const subject: WbsStateApiService = TestBed.inject(WbsStateApiService);

    const emit = [];
    subject.accessToken$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<string>'testToken');
  });

});
