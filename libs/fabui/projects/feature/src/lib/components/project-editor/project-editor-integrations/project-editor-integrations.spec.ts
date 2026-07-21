jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component } = jest.requireActual<typeof import('@angular/core')>('@angular/core');
  function makeStub(sel: string) {
    @Component({ selector: sel, standalone: true, template: '' })
    class Stub {}
    return Stub;
  }
  return {
    ModusWcButton: makeStub('modus-wc-button'),
    ModusWcAlert: makeStub('modus-wc-alert'),
    ModusWcCheckbox: makeStub('modus-wc-checkbox'),
    ModusWcDate: makeStub('modus-wc-date'),
    ModusWcFileDropzone: makeStub('modus-wc-file-dropzone'),
    ModusWcIcon: makeStub('modus-wc-icon'),
    ModusWcInputFeedback: makeStub('modus-wc-input-feedback'),
    ModusWcInputLabel: makeStub('modus-wc-input-label'),
    ModusWcModal: makeStub('modus-wc-modal'),
    ModusWcRadio: makeStub('modus-wc-radio'),
    ModusWcSelect: makeStub('modus-wc-select'),
    ModusWcTextInput: makeStub('modus-wc-text-input'),
    ModusWcTextarea: makeStub('modus-wc-textarea'),
  };
});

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
  let projectsFacadeMock: Pick<
    FabuiProjectsFacade,
    'tcProjects$' | 'loading$' | 'updateProjectSuccess$' | 'getTCProjects'
  >;
  let sharedProjectsFacadeMock: Pick<SharedProjectsFacade, 'allUserProjects$' | 'loadCustomerProjects'>;

  beforeEach(async () => {
    jest.resetAllMocks();
    projectsFacadeMock = {
      tcProjects$: of([]),
      loading$: of(false),
      updateProjectSuccess$: of({ project: null } as any),
      getTCProjects: jest.fn(),
    };
    sharedProjectsFacadeMock = {
      allUserProjects$: of([]),
      loadCustomerProjects: jest.fn(),
    };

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
          useValue: projectsFacadeMock,
        },
        {
          provide: SharedProjectsFacade,
          useValue: sharedProjectsFacadeMock,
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
