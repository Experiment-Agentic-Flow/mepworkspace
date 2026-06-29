import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { MockComponent } from 'ng-mocks';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ProjectModelsComponent } from './project-models.component';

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

describe('ProjectModelsComponent', () => {
  let fixture: ComponentFixture<ProjectModelsComponent>;
  let component: ProjectModelsComponent;

  beforeEach(async () => {
    jest.resetAllMocks();

    TestBed.overrideComponent(ProjectModelsComponent, {
      set: { imports: [MockComponent(ProjectModelsListComponent)] },
    });

    await TestBed.configureTestingModule({
      imports: [ProjectModelsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectModelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the child list component', () => {
    const childEl = fixture.debugElement.query(By.directive(ProjectModelsListComponent));
    expect(childEl).not.toBeNull();
  });

  it('should pass projectId to the child component', () => {
    fixture.componentRef.setInput('projectId', 'project-abc');
    fixture.detectChanges();

    const childEl = fixture.debugElement.query(By.directive(ProjectModelsListComponent));
    expect(childEl.componentInstance.projectId).toBe('project-abc');
  });

  it('should emit selectedModel when child emits selectedModel', () => {
    const emitSpy = jest.spyOn(component.selectedModel, 'emit');
    const model = createModel({ id: 'model-42' });

    const childEl = fixture.debugElement.query(By.directive(ProjectModelsListComponent));
    childEl.componentInstance.selectedModel.emit(model);
    fixture.detectChanges();

    expect(emitSpy).toHaveBeenCalledWith(model);
  });

  it('should emit countsChange when child emits countsChange', () => {
    const emitSpy = jest.spyOn(component.countsChange, 'emit');
    const counts = { ingested: 3, total: 7 };

    const childEl = fixture.debugElement.query(By.directive(ProjectModelsListComponent));
    childEl.componentInstance.countsChange.emit(counts);
    fixture.detectChanges();

    expect(emitSpy).toHaveBeenCalledWith(counts);
  });
});
