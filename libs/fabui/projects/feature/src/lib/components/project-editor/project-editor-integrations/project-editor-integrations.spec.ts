import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ProjectsFacade as SharedProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ProjectEditorIntegrationsComponent } from './project-editor-integrations.component';

describe('ProjectEditorIntegrationsComponent', () => {
  let component: ProjectEditorIntegrationsComponent;
  let fixture: ComponentFixture<ProjectEditorIntegrationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectEditorIntegrationsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        {
          provide: FabuiProjectsFacade,
          useValue: {
            tcProjects$: of([]),
            updateProjectSuccess$: of({ project: null } as any),
            getTCProjects: jest.fn(),
          },
        },
        {
          provide: SharedProjectsFacade,
          useValue: {
            allUserProjects$: of([]),
            loadCustomerProjects: jest.fn(),
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectEditorIntegrationsComponent, {
      set: { schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectEditorIntegrationsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
