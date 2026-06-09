import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DashboardModelContextService } from './dashboard-model-context.service';
import { FocusNavigationContextService } from './focus-navigation-context.service';
import { NavigationOriginService } from './navigation-origin.service';
import { WpFocusContextService } from './wp-focus-context.service';

describe('WpFocusContextService', () => {
  let subject: WpFocusContextService;
  let navigationOrigin: NavigationOriginService;
  let focusNav: FocusNavigationContextService;
  let router: Router;
  let toast: MepToastService;

  const seededWp = {
    id: 'wp-1779181704021-bfsgz0',
    name: 'Seeded WP',
    assemblyCount: 1,
    totalItems: 1,
  };

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [
        WpFocusContextService,
        NavigationOriginService,
        {
          provide: ProjectsService,
          useValue: {
            getAllProjects: jest.fn(),
            getFilesAndFolders: jest.fn(),
          },
        },
        {
          provide: FocusNavigationContextService,
          useValue: {
            setContext: jest.fn(),
          },
        },
        {
          provide: DashboardModelContextService,
          useValue: {
            getAndClear: jest.fn().mockReturnValue(null),
          },
        },
        {
          provide: MepToastService,
          useValue: {
            warning: jest.fn(),
            error: jest.fn(),
          },
        },
        {
          provide: Router,
          useValue: {
            navigate: jest.fn().mockResolvedValue(true),
          },
        },
      ],
    });

    subject = TestBed.inject(WpFocusContextService);
    navigationOrigin = TestBed.inject(NavigationOriginService);
    focusNav = TestBed.inject(FocusNavigationContextService);
    router = TestBed.inject(Router);
    toast = TestBed.inject(MepToastService);
    navigationOrigin.clearReturnTarget();
  });

  it('should set return target and navigate to focus when opening a seeded work package', () => {
    const setReturnTargetSpy = jest.spyOn(navigationOrigin, 'setReturnTarget');

    subject.navigateWorkPackageToFocusPage(
      seededWp,
      { id: 'proj-1' },
      router,
      toast,
      { commands: ['/work-packages'] }
    );

    expect(setReturnTargetSpy).toHaveBeenCalledWith(['/work-packages'], undefined);
    expect(focusNav.setContext).toHaveBeenCalledWith(
      expect.objectContaining({
        focusType: 'workPackage',
        workPackageId: seededWp.id,
        workPackageName: seededWp.name,
      })
    );
    expect(router.navigate).toHaveBeenCalledWith(['/focus'], {
      queryParams: { focusContext: 'true' },
    });
  });

  it('should set return target with query params when navigating to focus', () => {
    const setReturnTargetSpy = jest.spyOn(navigationOrigin, 'setReturnTarget');

    subject.navigateWorkPackageToFocusPage(
      seededWp,
      { id: 'proj-1' },
      router,
      toast,
      { commands: ['/projects', 'proj-1'], queryParams: { tab: 'work-packages' } }
    );

    expect(setReturnTargetSpy).toHaveBeenCalledWith(['/projects', 'proj-1'], {
      tab: 'work-packages',
    });
  });

  it('should not set return target when none is provided', () => {
    const setReturnTargetSpy = jest.spyOn(navigationOrigin, 'setReturnTarget');

    subject.navigateWorkPackageToFocusPage(seededWp, { id: 'proj-1' }, router, toast);

    expect(setReturnTargetSpy).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/focus'], {
      queryParams: { focusContext: 'true' },
    });
  });

  it('should set return target when navigating to viewer 3d', () => {
    const setReturnTargetSpy = jest.spyOn(navigationOrigin, 'setReturnTarget');
    const tcProjects = TestBed.inject(ProjectsService);
    jest.spyOn(tcProjects, 'getAllProjects').mockReturnValue(
      of([{ id: 'tc-uuid', name: 'Demo Project' }])
    );
    jest.spyOn(tcProjects, 'getFilesAndFolders').mockReturnValue(
      of({
        items: [
          {
            tp: 'file',
            nm: 'Westminster Pipe Demo 2024.trb',
            id: 'rsMneTzaHKY.trb',
          },
        ],
      })
    );

    subject.navigateWorkPackageToViewer3d(
      seededWp,
      {
        id: 'proj-1',
        trimbleConnect: { projectName: 'Demo Project' },
      },
      router,
      toast,
      { commands: ['/work-packages'] }
    );

    expect(setReturnTargetSpy).toHaveBeenCalledWith(['/work-packages'], undefined);
    expect(router.navigate).toHaveBeenCalledWith(['/viewer-3d'], {
      queryParams: { wpFocus: 'true' },
    });
  });
});
