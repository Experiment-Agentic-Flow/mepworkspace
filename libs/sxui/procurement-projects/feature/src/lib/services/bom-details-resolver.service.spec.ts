import { TestBed } from '@angular/core/testing';
import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { BomDetailsResolverService } from './bom-details-resolver.service';

describe('BomDetailsResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        BomDetailsResolverService,
        {
          provide: SxuiProjectsFacade,
          useFactory: () =>
            MockService(SxuiProjectsFacade, {
              selectedProject$: EMPTY,
              getProject() {},
            }),
        },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(BomDetailsResolverService);

    expect(service).toBeTruthy();
  });

  it('should emit true when the bom is loaded properly', () => {
    const route = <any>{
      params: {
        bomId: 'bomIdTest',
      },
    };

    const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
    sxuiProjectsFacade.bom$ = of(<any>{});

    const loadBomSpy = spyOn(sxuiProjectsFacade, 'loadBom');

    let emit = {};
    const service = TestBed.inject(BomDetailsResolverService);
    service.resolve(route, <any>{}).subscribe((result) => (emit = result));

    actions$.next(SxuiProjectsActions.loadBomSuccess({ bom: <any>{} }));

    expect(emit).toEqual(true);
    expect(loadBomSpy).toHaveBeenCalledWith('bomIdTest');
  });

  it('should emit false when there is an issue with getting the bom', () => {
    const route = <any>{
      params: {
        bomId: 'bomIdTest',
      },
    };

    const sxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
    sxuiProjectsFacade.selectedProject$ = of(<any>{});

    const loadBomSpy = spyOn(sxuiProjectsFacade, 'loadBom');

    let emit = {};
    const service = TestBed.inject(BomDetailsResolverService);
    service.resolve(route, <any>{}).subscribe((result) => (emit = result));

    actions$.next(SxuiProjectsActions.loadBomFailure({ errorMessage: '' }));

    expect(emit).toEqual(false);
    expect(loadBomSpy).toHaveBeenCalledWith('bomIdTest');
  });
});
