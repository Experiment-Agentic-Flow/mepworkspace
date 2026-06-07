import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectDetailsComponent } from './project-details.component';

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;
  let router: Router;

  beforeEach(async () => {
    jest.resetAllMocks();

    TestBed.overrideComponent(ProjectDetailsComponent, {
      set: { imports: [], template: '' },
    });

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection()],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return fallback link when returnUrl is not provided', () => {
    fixture.componentRef.setInput('returnUrl', null);

    expect(component.backLink()).toEqual(['/projects']);
  });

  it('should parse and return url tree when returnUrl is present', () => {
    const parseUrlSpy = jest.spyOn(router, 'parseUrl');
    fixture.componentRef.setInput('returnUrl', '/projects/project-1/editor?tab=basics');

    component.backLink();

    expect(parseUrlSpy).toHaveBeenCalledWith('/projects/project-1/editor?tab=basics');
  });

  it('should navigate to fallback when navigateBack is called with no returnUrl', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    fixture.componentRef.setInput('returnUrl', null);

    component.navigateBack();

    expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
  });

  it('should navigate to editor when navigateEdit is called with a projectId', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    fixture.componentRef.setInput('projectId', 'project-1');

    component.navigateEdit();

    expect(navigateSpy).toHaveBeenCalledWith(
      ['/projects', 'project-1', 'editor'],
      expect.objectContaining({ queryParams: expect.objectContaining({ tab: 'basics' }) })
    );
  });

  it('should not navigate when navigateEdit is called without a projectId', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    fixture.componentRef.setInput('projectId', null);

    component.navigateEdit();

    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should have default work package input values', () => {
    expect(component.totalWorkPackages()).toBe(0);
    expect(component.completedWorkPackages()).toBe(0);
    expect(component.activeWorkPackages()).toBe(0);
  });

  it('should reflect work package inputs when set', () => {
    fixture.componentRef.setInput('totalWorkPackages', 20);
    fixture.componentRef.setInput('completedWorkPackages', 8);
    fixture.componentRef.setInput('activeWorkPackages', 3);

    expect(component.totalWorkPackages()).toBe(20);
    expect(component.completedWorkPackages()).toBe(8);
    expect(component.activeWorkPackages()).toBe(3);
  });
});
