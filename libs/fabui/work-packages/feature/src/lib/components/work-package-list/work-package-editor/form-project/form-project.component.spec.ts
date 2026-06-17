import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { WpFormProjectComponent } from './form-project.component';

describe('WpFormProjectComponent', () => {
  let subject: WpFormProjectComponent;
  let projectsServiceMock: ProjectsService;

  beforeEach(() => {
    jest.resetAllMocks();
    projectsServiceMock = MockService(ProjectsService, {
      searchProjects: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: ProjectsService, useValue: projectsServiceMock }],
    });
    subject = TestBed.runInInjectionContext(() => new WpFormProjectComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit valueChange with projectId and project when project is selected', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    subject.form.controls.project.setValue({ id: 'p-1', name: 'Project A' } as any);
    expect(valueChangeSpy).toHaveBeenCalledWith({
      projectId: 'p-1',
      project: { id: 'p-1', name: 'Project A', color: '' },
    });
  });

  it('should emit valueChange with nulls when project is cleared', () => {
    const valueChangeSpy = jest.spyOn(subject.valueChange, 'emit');
    subject.form.controls.project.setValue(null);
    expect(valueChangeSpy).toHaveBeenCalledWith({ projectId: null, project: null });
  });

  it('should emit validityChange on valueChange', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    subject.form.controls.project.setValue({ id: 'p-1', name: 'Project A' } as any);
    expect(validityChangeSpy).toHaveBeenCalledWith(subject.form.valid);
  });

  it('should mark form as touched and emit validityChange on markAllAsTouched', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    subject.markAllAsTouched();
    expect(subject.form.touched).toBe(true);
    expect(validityChangeSpy).toHaveBeenCalledWith(subject.form.valid);
  });

  it('should patch form when projectId and projectName are both set via effect', () => {
    const validityChangeSpy = jest.spyOn(subject.validityChange, 'emit');
    (subject as any).projectId = signal('p-effect');
    (subject as any).projectName = signal('Effect Project');
    TestBed.flushEffects();
    expect(subject.form.controls.project.value).toEqual(expect.objectContaining({ id: 'p-effect', name: 'Effect Project' }));
    expect(validityChangeSpy).toHaveBeenCalled();
  });

  it('should not patch form when projectId is missing in effect', () => {
    (subject as any).projectId = signal(null);
    (subject as any).projectName = signal('Some Project');
    TestBed.flushEffects();
    expect(subject.form.controls.project.value).toBeNull();
  });

  it('should not patch form when projectName is null but projectId is set', () => {
    (subject as any).projectId = signal('p-id');
    (subject as any).projectName = signal(null);
    TestBed.flushEffects();
    expect(subject.form.controls.project.value).toBeNull();
  });
});
