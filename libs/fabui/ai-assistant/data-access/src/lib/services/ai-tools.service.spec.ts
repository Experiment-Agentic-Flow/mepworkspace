import { NgZone, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AiToolsService } from './ai-tools.service';

describe('AiToolsService', () => {
  let subject: AiToolsService;
  let router: { navigate: jest.Mock };
  let ngZoneRunSpy: jest.SpiedFunction<NgZone['run']>;

  beforeEach(() => {
    jest.resetAllMocks();

    router = {
      navigate: jest.fn().mockResolvedValue(true),
    };

    TestBed.configureTestingModule({
      providers: [AiToolsService, { provide: Router, useValue: router }, provideZoneChangeDetection()],
    });

    subject = TestBed.inject(AiToolsService);
    const ngZone = TestBed.inject(NgZone);
    ngZoneRunSpy = jest.spyOn(ngZone, 'run').mockImplementation(((fn: () => unknown) => fn()) as NgZone['run']);
  });

  it('should return all seven runtime tools when getRunTimeTools is called', () => {
    const tools = subject.getRunTimeTools();

    expect(Object.keys(tools)).toEqual([
      'navigate_to_projects',
      'navigate_to_project',
      'apply_project_search',
      'apply_project_sort',
      'set_project_view_mode',
      'navigate_to_workpackages',
      'open_create_project_dialog',
    ]);
  });

  it('should navigate to projects list when navigate_to_projects callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['navigate_to_projects'].callback({});

    expect(ngZoneRunSpy).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/projects']);
    expect(result).toBe('Navigated to the projects list page.');
  });

  it('should navigate to project detail when navigate_to_project callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['navigate_to_project'].callback({ projectId: 'proj-1' });

    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'proj-1']);
    expect(result).toBe('Opened project proj-1.');
  });

  it('should apply project search query params when apply_project_search callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['apply_project_search'].callback({ keyword: 'mercury' });

    expect(router.navigate).toHaveBeenCalledWith(['/projects'], {
      queryParams: { q: 'mercury' },
      queryParamsHandling: 'merge',
    });
    expect(result).toBe('Applied project search: "mercury".');
  });

  it('should apply project sort query params when apply_project_sort callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['apply_project_sort'].callback({ sortField: 'name', sortOrder: 'desc' });

    expect(router.navigate).toHaveBeenCalledWith(['/projects'], {
      queryParams: { sort: 'name', order: 'desc' },
      queryParamsHandling: 'merge',
    });
    expect(result).toBe('Sorted projects by name desc.');
  });

  it('should switch project view mode when set_project_view_mode callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['set_project_view_mode'].callback({ mode: 'table' });

    expect(router.navigate).toHaveBeenCalledWith(['/projects'], {
      queryParams: { view: 'table' },
      queryParamsHandling: 'merge',
    });
    expect(result).toBe('Switched project list to table view.');
  });

  it('should navigate to work packages when navigate_to_workpackages callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['navigate_to_workpackages'].callback({ projectId: 'proj-2' });

    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'proj-2', 'work-packages']);
    expect(result).toBe('Opened work packages for project proj-2.');
  });

  it('should open create project dialog when open_create_project_dialog callback runs', async () => {
    const tools = subject.getRunTimeTools();

    const result = await tools['open_create_project_dialog'].callback({});

    expect(router.navigate).toHaveBeenCalledWith(['/projects'], {
      queryParams: { action: 'create' },
      queryParamsHandling: 'merge',
    });
    expect(result).toBe('Opened create project dialog.');
  });

  it('should expose expected tool definitions when getRunTimeTools is called', () => {
    const tools = subject.getRunTimeTools();

    expect(tools['navigate_to_projects'].definition.name).toBe('navigate_to_projects');
    expect(tools['navigate_to_project'].definition.parameters.required).toEqual(['projectId']);
    expect(tools['apply_project_search'].definition.parameters.required).toEqual(['keyword']);
    expect(tools['apply_project_sort'].definition.parameters.required).toEqual(['sortField', 'sortOrder']);
    expect(tools['set_project_view_mode'].definition.parameters.required).toEqual(['mode']);
    expect(tools['navigate_to_workpackages'].definition.parameters.required).toEqual(['projectId']);
    expect(tools['open_create_project_dialog'].definition.parameters.required).toEqual([]);
  });
});
