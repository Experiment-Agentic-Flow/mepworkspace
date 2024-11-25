import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsComponent } from './projects.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { MockService } from 'ng-mocks';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/quick-list/data-access';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;
  let projectsFacade: SxmobileProjectsFacade;
  let quickListFacade: SxmobileQuickListFacade;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  beforeEach(async () => {
    projectsFacade = MockService(SxmobileProjectsFacade, {
      allUserProjects$: of(),
    });

    quickListFacade = MockService(SxmobileQuickListFacade, {
      resetActiveQuickList: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ProjectsComponent],
      providers: [
        { provide: SxmobileProjectsFacade, useValue: projectsFacade },
        { provide: SxmobileQuickListFacade, useValue: quickListFacade },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle onProjectClick', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());
    component.projects = mockProjects;
    component.onProjectClick(component.projects[1]);
    expect(routerSpy).toHaveBeenCalledWith(['/projects/2']);
  });

  it('should set allUserProjectsItems$', (done) => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.allUserProjectsItems$ = of(mockProjects as ProcurementProject[]);
    component.ngOnInit();
    component.allUserProjectsItems$.subscribe((projects) => {
      expect(projects).toEqual(mockProjects);
      done();
    });
  });
});
