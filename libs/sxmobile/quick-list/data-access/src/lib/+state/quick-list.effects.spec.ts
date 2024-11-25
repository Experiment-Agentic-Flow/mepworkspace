import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject } from 'rxjs';
import { SxmobileQuickListEffects } from './quick-list.effects';
import { SxmobileQuickListFacade } from './quick-list.facade';
import { SxmobileQuickListService } from '../services/quick-list.service';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { MockService } from 'ng-mocks';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxmobileQuickListEffects;
  let service: SxmobileQuickListService;

  beforeEach(() => {
    const projectsFacadeStub = MockService(SxmobileQuickListFacade, {});
    actions$ = new ReplaySubject(1);

    const serviceStub: SxmobileQuickListService = <any>{
      getProjects() {
        return of([]);
      },
      getPurchaseLists() {
        return of([]);
      },
      getPresetLists() {
        return of([]);
      },
      getProducts() {
        return of([]);
      },
      getProjectById() {
        return of([]);
      },
      getRequisitions() {
        return of([]);
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxmobileQuickListEffects,
        { provide: SxmobileQuickListFacade, useFactory: () => projectsFacadeStub },
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
        { provide: SxmobileQuickListService, useFactory: () => serviceStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SxmobileQuickListEffects);
    service = TestBed.inject(SxmobileQuickListService);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxmobileQuickListEffects);
    expect(effects).toBeTruthy();
  });
});
