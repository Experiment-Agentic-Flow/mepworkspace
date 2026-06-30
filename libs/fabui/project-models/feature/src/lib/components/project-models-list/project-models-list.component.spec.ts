import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ProjectModelsFacade } from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ProjectModelsListComponent } from './project-models-list.component';

const createModel = (overrides: Partial<IModel> = {}): IModel => ({
  id: 'model-1',
  projectId: 'project-1',
  trimbleConnect: { projectId: null, region: '' },
  modelId: 'tc-model-1',
  versionId: 'v1',
  revision: 1,
  size: 100,
  name: 'Test Model',
  path: '/path/to/model',
  ingested: false,
  outdated: false,
  createInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  updateInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  ...overrides,
});

describe('ProjectModelsListComponent', () => {
  let fixture: ComponentFixture<ProjectModelsListComponent>;
  let component: ProjectModelsListComponent;
  let facadeMock: ProjectModelsFacade;
  let modelsSubject: BehaviorSubject<IModel[]>;
  let loadingSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    jest.resetAllMocks();

    modelsSubject = new BehaviorSubject<IModel[]>([]);
    loadingSubject = new BehaviorSubject<boolean>(false);

    facadeMock = MockService(ProjectModelsFacade, {
      models$: modelsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      searchModelsByProject: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [ProjectModelsListComponent],
      providers: [{ provide: ProjectModelsFacade, useValue: facadeMock }],
    })
      .overrideComponent(ProjectModelsListComponent, { set: { template: '<div></div>' } })
      .compileComponents();

    fixture = TestBed.createComponent(ProjectModelsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call searchModelsByProject when projectId is set', () => {
    fixture.componentRef.setInput('projectId', 'project-123');
    fixture.detectChanges();

    expect(facadeMock.searchModelsByProject).toHaveBeenCalledWith(
      'project-123',
      { pagination: { pageIndex: 0, pageSize: 100 } },
      'project-models-list',
    );
  });

  it('should not call searchModelsByProject when projectId is null', () => {
    expect(facadeMock.searchModelsByProject).not.toHaveBeenCalled();
  });

  it('should compute fabricationModels as all models', () => {
    const models = [createModel({ id: 'a' }), createModel({ id: 'b' }), createModel({ id: 'c' })];
    modelsSubject.next(models);
    fixture.detectChanges();

    expect(component.fabricationModels()).toHaveLength(3);
    expect(component.fabricationModels().map((m) => m.id)).toEqual(['a', 'b', 'c']);
  });

  it('should compute otherModels as all models', () => {
    const models = [createModel({ id: 'a' }), createModel({ id: 'b' })];
    modelsSubject.next(models);
    fixture.detectChanges();

    expect(component.otherModels()).toHaveLength(2);
    expect(component.otherModels().map((m) => m.id)).toEqual(['a', 'b']);
  });

  it('should emit countsChange with ingested count and total when models change', () => {
    const emitSpy = jest.spyOn(component.countsChange, 'emit');

    modelsSubject.next([
      createModel({ id: 'a', ingested: true }),
      createModel({ id: 'b', ingested: false }),
      createModel({ id: 'c', ingested: true }),
    ]);
    fixture.detectChanges();

    expect(emitSpy).toHaveBeenCalledWith({ fabrication: 3, other: 3, total: 3 });
  });

  it('should emit countsChange with zero counts when models list is empty', () => {
    const emitSpy = jest.spyOn(component.countsChange, 'emit');

    modelsSubject.next([]);
    fixture.detectChanges();

    expect(emitSpy).toHaveBeenCalledWith({ fabrication: 0, other: 0, total: 0 });
  });

  it('should reflect loading state from facade', () => {
    loadingSubject.next(true);
    fixture.detectChanges();

    expect(component.loading()).toBe(true);
  });

  it('should set activeGroup when expandCollapseChange is called with expanded true', () => {
    component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: true } }));

    expect(component.activeGroup()).toBe('other');
  });

  it('should not change activeGroup when expandCollapseChange is called with expanded false', () => {
    component.expandCollapseChange('other', new CustomEvent('modus-collapse', { detail: { expanded: false } }));

    expect(component.activeGroup()).toBe('fabrication');
  });
});
