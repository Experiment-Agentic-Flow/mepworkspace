import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { WorkPackagesByProjectComponent } from './work-packages-by-project.component';

describe('WorkPackagesByProjectComponent', () => {
  let fixture: ComponentFixture<WorkPackagesByProjectComponent>;
  let component: WorkPackagesByProjectComponent;
  let paramMapSubject: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let facadeMock: WorkPackagesFacade;

  beforeEach(async () => {
    jest.resetAllMocks();

    facadeMock = MockService(WorkPackagesFacade, {
      loading$: EMPTY,
      workPackages$: EMPTY,
      pagination$: EMPTY,
      error$: EMPTY,
    });

    paramMapSubject = new BehaviorSubject(convertToParamMap({ projectId: 'project-123' }));

    await TestBed.configureTestingModule({
      imports: [
        WorkPackagesByProjectComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { workPackages: { page: { titleProject: 'Work Packages by Project {{projectId}}' } } } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
            reRenderOnLangChange: true,
          },
        }),
      ],
      providers: [
        { provide: WorkPackagesFacade, useValue: facadeMock },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMapSubject.asObservable(),
            snapshot: { paramMap: convertToParamMap({ projectId: 'project-123' }) },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesByProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose project id from route params as reactive signal', () => {
    expect(component.projectId()).toBe('project-123');
  });

  it('should update project id when route params change', () => {
    expect(component.projectId()).toBe('project-123');
    paramMapSubject.next(convertToParamMap({ projectId: 'project-456' }));
    expect(component.projectId()).toBe('project-456');
  });

  it('should render by-project title element', () => {
    const title = fixture.nativeElement.querySelector('.work-packages-page__title');
    expect(title).toBeTruthy();
    expect(component.projectId()).toBe('project-123');
  });

  it('should return empty string when project id is missing', () => {
    paramMapSubject.next(convertToParamMap({}));
    expect(component.projectId()).toBe('');
  });
});
