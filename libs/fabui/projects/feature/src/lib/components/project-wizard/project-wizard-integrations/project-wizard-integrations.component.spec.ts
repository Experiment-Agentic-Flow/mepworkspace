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

import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';

describe('ProjectWizardIntegrationsComponent', () => {
  let component: ProjectWizardIntegrationsComponent;
  let fixture: ComponentFixture<ProjectWizardIntegrationsComponent>;


  let loadingSubject: BehaviorSubject<boolean>;
  let projectsFacadeMock: Pick<FabuiProjectsFacade, 'tcProjects$' | 'loading$' | 'getTCProjects'>;

  beforeEach(async () => {
    jest.resetAllMocks();
    loadingSubject = new BehaviorSubject(false);
    projectsFacadeMock = {
      tcProjects$: of([
        { id: 'tc-project-1', name: 'TC Project 1', region: 'us-east-1' },
        { id: 'tc-project-2', name: 'TC Project 2', region: 'us-west-2' },
      ] as never[]),
      loading$: loadingSubject.asObservable(),
      getTCProjects: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardIntegrationsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        { provide: FabuiProjectsFacade, useValue: projectsFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default trimble connect mode to link when creating a new project', () => {
    expect(component.form.controls.trimbleConnectMode.value).toBe('link');
  });

  it('should load tc projects on init', () => {
    expect(projectsFacadeMock.getTCProjects).toHaveBeenCalledWith('projects.get-tc-projects');
  });

  it('should force link mode when editing a project', () => {
    fixture.componentRef.setInput('project', { id: 'project-1' });
    fixture.detectChanges();

    expect(component.form.controls.trimbleConnectMode.value).toBe('link');
  });

  it('should keep create mode when user selects create and no linked project exists', () => {
    component.form.controls.trimbleConnectMode.setValue('create');
    component.form.controls.trimbleConnectMode.markAsDirty();

    fixture.componentRef.setInput('project', { name: 'New Project' });
    fixture.detectChanges();

    expect(component.form.controls.trimbleConnectMode.value).toBe('create');
  });

  it('should require Trimble Connect workspace when linking', () => {
    component.form.controls.trimbleConnectMode.setValue('link');

    const control = component.form.controls.trimbleConnectLinkedProjectId;
    control.setValue(null);
    control.updateValueAndValidity();

    expect(control.hasError('required')).toBe(true);
  });

  it('should build select options with placeholder', () => {
    const options = component.buildSelectOptions('Choose');

    expect(options[0]).toEqual({ label: 'Choose', value: '' });
    expect(options[1]).toEqual({ label: 'TC Project 1', value: 'tc-project-1' });
    expect(options[2]).toEqual({ label: 'TC Project 2', value: 'tc-project-2' });
  });

  it('should include missing linked project id in options', () => {
    fixture.componentRef.setInput('project', { trimbleConnect: { projectId: 'tc-missing' } });
    fixture.detectChanges();

    const options = component.buildSelectOptions('Choose');

    expect(options.some((option) => option.value === 'tc-missing')).toBe(true);
  });

  it('should include initial linked project id in options', () => {
    fixture.componentRef.setInput('initialProject', { trimbleConnect: { projectId: 'tc-initial' } });
    fixture.detectChanges();

    const options = component.buildSelectOptions('Choose');

    expect(options.some((option) => option.value === 'tc-initial')).toBe(true);
  });

  it('should update trimble linked project value', () => {
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-208');

    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBe('tc-project-208');
  });

  it('should update auto sync access value', () => {
    component.form.controls.autoSyncAccess.setValue(true);

    expect(component.form.controls.autoSyncAccess.value).toBe(true);
  });

  it('should disable linked project control while tc projects are loading', () => {
    const control = component.form.controls.trimbleConnectLinkedProjectId;
    expect(control.disabled).toBe(false);

    loadingSubject.next(true);

    expect(component.tcLoading()).toBe(true);
    expect(control.disabled).toBe(true);
  });

  it('should re-enable linked project control when tc projects finish loading', () => {
    const control = component.form.controls.trimbleConnectLinkedProjectId;
    loadingSubject.next(true);
    expect(control.disabled).toBe(true);

    loadingSubject.next(false);

    expect(component.tcLoading()).toBe(false);
    expect(control.disabled).toBe(false);
  });

  it('should return undefined from getFeedback when control is not touched', () => {
    const t = (key: string) => key;

    expect(component.getFeedback('trimbleConnectLinkedProjectId', t)).toBeUndefined();
  });

  it('should return required feedback when control has required error and is touched', () => {
    const t = (key: string) => `translated:${key}`;
    const control = component.form.controls.trimbleConnectLinkedProjectId;
    control.markAsTouched();
    control.setErrors({ required: true });

    const feedback = component.getFeedback('trimbleConnectLinkedProjectId', t);

    expect(feedback).toEqual({
      level: 'error',
      message: 'translated:validation.trimbleConnectProjectRequired',
    });
  });

  it('should return generic error feedback when control has unmapped error', () => {
    const t = (key: string) => key;
    const control = component.form.controls.trimbleConnectLinkedProjectId;
    control.markAsTouched();
    control.setErrors({ custom: true });

    const feedback = component.getFeedback('trimbleConnectLinkedProjectId', t);

    expect(feedback).toEqual({ level: 'error' });
  });

  it('should mark controls as touched when markAllAsTouched is called', () => {
    const control = component.form.controls.trimbleConnectLinkedProjectId;
    expect(control.touched).toBe(false);

    component.markAllAsTouched();

    expect(control.touched).toBe(true);
  });


  it('should clear required validator when trimble mode changes to create', () => {
    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue(null);
    component.form.controls.trimbleConnectLinkedProjectId.updateValueAndValidity();
    expect(component.form.controls.trimbleConnectLinkedProjectId.hasError('required')).toBe(true);

    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-100');
    component.form.controls.trimbleConnectMode.setValue('create');
    component.form.controls.trimbleConnectLinkedProjectId.updateValueAndValidity();

    expect(component.form.controls.trimbleConnectLinkedProjectId.hasError('required')).toBe(false);
    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBeNull();
  });

  it('should emit trimbleConnect payload when link mode is selected with a linked project', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-1', region: 'us-east-1' });
  });

  it('should emit create mode without trimbleConnect payload when create is selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');
    component.form.controls.trimbleConnectMode.setValue('create');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toBeNull();
  });

  it('should emit link mode without trimbleConnect payload when no linked project is selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectMode.setValue('link');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toBeNull();
  });

  it('should not emit trimbleConnect payload when link mode has no linked project selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectLinkedProjectId.setValue(null);

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toBeNull();
  });

  it('should use selected tc project region in emitted trimble payload when available', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([{ id: 'tc-project-2', name: 'TC Project 2', region: 'us-west-2' } as never]);

    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-2');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-2', region: 'us-west-2' });
  });

  it('should fallback to draft region when linked project is not found', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([] as never[]);
    fixture.componentRef.setInput('project', {
      trimbleConnect: { projectId: 'tc-missing', region: 'eu-central-1' },
    });
    fixture.detectChanges();

    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-missing');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-missing', region: 'eu-central-1' });
  });

  it('should fallback to initial project region when linked project is not found', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([] as never[]);
    fixture.componentRef.setInput('initialProject', {
      trimbleConnect: { projectId: 'tc-initial', region: 'ap-south-1' },
    });
    fixture.componentRef.setInput('project', { name: 'Draft Project' });
    fixture.detectChanges();

    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-initial');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-initial', region: 'ap-south-1' });
  });

  it('should toggle edit confirmation visibility', () => {
    expect(component.editConfirmationOpen()).toBe(false);

    component.toggleConfirmForm();

    expect(component.editConfirmationOpen()).toBe(true);
  });

  it('should mark edit as confirmed and close confirmation modal', () => {
    component.editConfirmationOpen.set(true);

    component.userConfirmEdit();

    expect(component.editConfirmed()).toBe(true);
    expect(component.editConfirmationOpen()).toBe(false);
  });

  it('should reset edit confirmation state when entering edit mode', () => {
    component.editConfirmed.set(true);
    component.editConfirmationOpen.set(true);

    fixture.componentRef.setInput('project', { id: 'project-1' });
    fixture.detectChanges();

    expect(component.editConfirmed()).toBe(false);
    expect(component.editConfirmationOpen()).toBe(false);
  });

});
