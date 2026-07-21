import { TestBed } from '@angular/core/testing';

import { ProjectListsResolverService } from './project-lists-resolver.service';
import { of, Subject } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { Paginated, PresetList, PurchaseList } from '@hcworkspace/sxmobile/projects/model';

describe('ProjectListsResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectListsServiceStub = {
    loadAllPresetLists: (pageNumber = 1, pageSize = 100) => {
      return of(pageNumber, pageSize);
    },
    loadAllPurchaseLists: (pageNumber = 1, pageSize = 100) => {
      return of(pageNumber, pageSize);
    },
  };

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProjectListsResolverService,
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        { provide: ProjectsService, useFactory: () => projectListsServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: ProjectListsResolverService = TestBed.inject(ProjectListsResolverService);
    expect(service).toBeTruthy();
  });

  it('should loadAllPresetLists on the projects facade', () => {
    const projectsService = TestBed.inject(ProjectsService);
    const loadPresetListsSpy = jest.spyOn(projectsService, 'loadAllPresetLists');

    const emits = [];
    const service = TestBed.inject(ProjectListsResolverService);
    service.resolve().subscribe((presetLists) => emits.push(presetLists));

    expect(loadPresetListsSpy).toHaveBeenCalled();
  });

  it('should provide true on action loadPresetListsSuccess', () => {
    const service = TestBed.inject(ProjectListsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    actions$.next(
      SxmobileProjectsActions.loadPresetListsSuccess({ presetLists: { items: [] } as Paginated<PresetList> })
    );

    expect(emits[0]).toEqual(true);
  });

  it('should provide false on action loadPresetListsFailure', () => {
    const service = TestBed.inject(ProjectListsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    actions$.next(SxmobileProjectsActions.loadPresetListsFailure({ errorMessage: '' }));

    expect(emits[0]).toEqual(false);
  });

  it('should provide true on action loadPurchaseListsSuccess', () => {
    const service = TestBed.inject(ProjectListsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    actions$.next(
      SxmobileProjectsActions.loadPurchaseListsSuccess({ purchaseLists: { items: [] } as Paginated<PurchaseList> })
    );

    expect(emits[0]).toEqual(true);
  });
});
