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

  it('should default readOnly to false', () => {
    expect(subject.readOnly()).toBe(false);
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
    expect(subject.form.controls.project.value).toEqual(
      expect.objectContaining({ id: 'p-effect', name: 'Effect Project' })
    );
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

  describe('searchProjects', () => {
    it('should call projectsService with keyword search when nameFilter is provided', () => {
      const mockItems = [
        { id: 'p-1', name: 'Alpha' },
        { id: 'p-2', name: 'Beta' },
      ];
      const of$ = require('rxjs').of;
      (projectsServiceMock.searchProjects as jest.Mock).mockReturnValue(of$({ data: mockItems }));

      let result: any;
      subject.searchProjects('Alpha').subscribe((items) => (result = items));

      expect(projectsServiceMock.searchProjects).toHaveBeenCalledWith(
        expect.objectContaining({ search: { keyword: { value: 'Alpha' } } })
      );
      expect(result).toEqual([
        { id: 'p-1', name: 'Alpha' },
        { id: 'p-2', name: 'Beta' },
      ]);
    });

    it('should call projectsService with undefined search when nameFilter is not provided', () => {
      const of$ = require('rxjs').of;
      (projectsServiceMock.searchProjects as jest.Mock).mockReturnValue(of$({ data: [] }));

      subject.searchProjects(undefined).subscribe();

      expect(projectsServiceMock.searchProjects).toHaveBeenCalledWith(expect.objectContaining({ search: undefined }));
    });

    it('should return empty array when response data is null', () => {
      const of$ = require('rxjs').of;
      (projectsServiceMock.searchProjects as jest.Mock).mockReturnValue(of$({ data: null }));

      let result: any;
      subject.searchProjects('test').subscribe((items) => (result = items));

      expect(result).toEqual([]);
    });

    it('should filter out projects missing id', () => {
      const of$ = require('rxjs').of;
      (projectsServiceMock.searchProjects as jest.Mock).mockReturnValue(
        of$({
          data: [
            { id: null, name: 'No ID' },
            { id: 'p-1', name: 'Valid' },
          ],
        })
      );

      let result: any;
      subject.searchProjects('test').subscribe((items) => (result = items));

      expect(result).toEqual([{ id: 'p-1', name: 'Valid' }]);
    });

    it('should filter out projects missing name', () => {
      const of$ = require('rxjs').of;
      (projectsServiceMock.searchProjects as jest.Mock).mockReturnValue(
        of$({
          data: [
            { id: 'p-1', name: null },
            { id: 'p-2', name: 'Valid' },
          ],
        })
      );

      let result: any;
      subject.searchProjects('test').subscribe((items) => (result = items));

      expect(result).toEqual([{ id: 'p-2', name: 'Valid' }]);
    });
  });

  describe('touched output', () => {
    it('should emit touched once when form becomes dirty and value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.project.setValue({ id: 'p-1', name: 'Project A' } as any);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not emit touched when value changes without form being dirty', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.controls.project.setValue({ id: 'p-1', name: 'Project A' } as any);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit touched only once across multiple dirty value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.project.setValue({ id: 'p-1', name: 'Project A' } as any);
      subject.form.controls.project.setValue({ id: 'p-2', name: 'Project B' } as any);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should reset touched tracking when projectId changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.project.setValue({ id: 'p-1', name: 'Project A' } as any);
      expect(spy).toHaveBeenCalledTimes(1);

      (subject as any).projectId = signal('p-new');
      (subject as any).projectName = signal('New Project');
      TestBed.flushEffects();

      subject.form.markAsDirty();
      subject.form.controls.project.setValue({ id: 'p-3', name: 'Project C' } as any);
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });
});
