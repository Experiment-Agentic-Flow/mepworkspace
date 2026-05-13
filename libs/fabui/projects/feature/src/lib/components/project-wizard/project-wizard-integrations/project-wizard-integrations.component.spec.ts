jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component } = jest.requireActual<typeof import('@angular/core')>('@angular/core');
  function makeStub(sel: string) {
    @Component({ selector: sel, standalone: true, template: '' })
    class Stub {}
    return Stub;
  }
  return {
    ModusWcButton: makeStub('modus-wc-button'),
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

import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ProjectsFacade as SharedProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of, Subject } from 'rxjs';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';

describe('ProjectWizardIntegrationsComponent', () => {
  let component: ProjectWizardIntegrationsComponent;
  let fixture: ComponentFixture<ProjectWizardIntegrationsComponent>;


  let updateProjectSuccessSubject: Subject<{ project: { id?: string; trimbleConnect?: { projectId?: string | null } | null } }>;
  let projectsFacadeMock: Pick<FabuiProjectsFacade, 'tcProjects$' | 'updateProjectSuccess$' | 'getTCProjects'>;
  let sharedProjectsFacadeMock: Pick<SharedProjectsFacade, 'allUserProjects$' | 'loadCustomerProjects'>;

  beforeEach(async () => {
    updateProjectSuccessSubject = new Subject<{ project: { id?: string; trimbleConnect?: { projectId?: string | null } | null } }>();
    projectsFacadeMock = {
      tcProjects$: of([
        { id: 'tc-project-1', name: 'TC Project 1' },
        { id: 'tc-project-2', name: 'TC Project 2' },
      ] as never[]),
      updateProjectSuccess$: updateProjectSuccessSubject.asObservable() as any,
      getTCProjects: jest.fn(),
    };
    sharedProjectsFacadeMock = {
      allUserProjects$: of([] as never[]),
      loadCustomerProjects: jest.fn(),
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
        { provide: SharedProjectsFacade, useValue: sharedProjectsFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectWizardIntegrationsComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();
    projectsFacadeMock.getTCProjects.mockClear();
    sharedProjectsFacadeMock.loadCustomerProjects.mockClear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should require Trimble Connect workspace when linking', () => {
    component.form.controls.trimbleConnectMode.setValue('link');

    const control = component.form.controls.trimbleConnectLinkedProjectId;
    control.setValue(null);
    control.updateValueAndValidity();

    expect(control.hasError('required')).toBe(true);
  });

  it('should require ProjectSight portfolio when creating', () => {
    component.form.controls.projectSightMode.setValue('create');

    const control = component.form.controls.projectSightPortfolio;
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

  it('should require linked project when ProjectSight is linked', () => {
    component.form.controls.projectSightMode.setValue('link');

    const linkedControl = component.form.controls.projectSightLinkedProjectId;
    linkedControl.setValue(null);
    linkedControl.updateValueAndValidity();
    const portfolioControl = component.form.controls.projectSightPortfolio;
    portfolioControl.setValue(null);
    portfolioControl.updateValueAndValidity();

    expect(linkedControl.hasError('required')).toBe(true);
    expect(portfolioControl.hasError('required')).toBe(false);
  });

  it('should update trimble linked project value', () => {
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-208');

    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBe('tc-project-208');
  });

  it('should update project sight linked project value', () => {
    component.form.controls.projectSightLinkedProjectId.setValue('ps-project-812');

    expect(component.form.controls.projectSightLinkedProjectId.value).toBe('ps-project-812');
  });

  it('should update auto sync access value', () => {
    component.form.controls.autoSyncAccess.setValue(true);

    expect(component.form.controls.autoSyncAccess.value).toBe(true);
  });

  it('should update project sight portfolio value', () => {
    component.form.controls.projectSightPortfolio.setValue('portfolio-123');

    expect(component.form.controls.projectSightPortfolio.value).toBe('portfolio-123');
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

  it('should clear linked project and portfolio validators when project sight mode is none', () => {
    component.form.controls.projectSightMode.setValue('link');
    component.form.controls.projectSightLinkedProjectId.setValue('ps-project-500');
    component.form.controls.projectSightPortfolio.setValue('portfolio-999');

    component.form.controls.projectSightMode.setValue('none');
    component.form.controls.projectSightLinkedProjectId.updateValueAndValidity();
    component.form.controls.projectSightPortfolio.updateValueAndValidity();

    expect(component.form.controls.projectSightLinkedProjectId.hasError('required')).toBe(false);
    expect(component.form.controls.projectSightPortfolio.hasError('required')).toBe(false);
    expect(component.form.controls.projectSightLinkedProjectId.value).toBeNull();
    expect(component.form.controls.projectSightPortfolio.value).toBeNull();
  });

  it('should emit trimbleConnect payload when link mode is selected with a linked project', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-1', region: '' });
    expect(emitted['trimbleConnectLinkedProjectId']).toBe('tc-project-1');
  });

  it('should emit create mode without trimbleConnect payload when create is selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');
    component.form.controls.trimbleConnectMode.setValue('create');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnectMode']).toBe('create');
    expect(emitted['trimbleConnectLinkedProjectId']).toBeNull();
    expect('trimbleConnect' in emitted).toBe(false);
  });

  it('should emit link mode without trimbleConnect payload when no linked project is selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectMode.setValue('link');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnectMode']).toBe('link');
    expect(emitted['trimbleConnectLinkedProjectId']).toBeNull();
    expect('trimbleConnect' in emitted).toBe(false);
  });

  it('should resolve connected trimble project name from shared projects first', () => {
    component.confirmedTrimbleProjectId.set('shared-1');
    component.sharedProjects.set([{ id: 'shared-1', name: 'Shared Project 1' } as never]);
    component.tcProjects.set([{ id: 'shared-1', name: 'TC Project 1' } as never]);

    expect(component.connectedTrimbleProjectName()).toBe('Shared Project 1');
  });

  it('should fallback connected trimble project name to id when no project name match exists', () => {
    component.confirmedTrimbleProjectId.set('unknown-project-id');
    component.sharedProjects.set([] as never[]);
    component.tcProjects.set([] as never[]);

    expect(component.connectedTrimbleProjectName()).toBe('unknown-project-id');
  });

  it('should not emit trimbleConnect payload when link mode has no linked project selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.controls.trimbleConnectLinkedProjectId.setValue(null);

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect('trimbleConnect' in emitted).toBe(false);
  });

  it('should use selected tc project region in emitted trimble payload when available', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([{ id: 'tc-project-2', name: 'TC Project 2', region: 'us-west-2' } as never]);

    component.form.controls.trimbleConnectMode.setValue('link');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-2');

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-2', region: 'us-west-2' });
  });

  it('should switch chooser mode and reset trimble link control on changeTrimbleConnectProject', () => {
    component.form.controls.trimbleConnectMode.setValue('create');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');

    component.changeTrimbleConnectProject();

    expect(projectsFacadeMock.getTCProjects).toHaveBeenCalledWith('projects.get-tc-projects');
    expect(component.isChoosingTrimbleConnectProject()).toBe(true);
    expect(component.form.controls.trimbleConnectMode.value).toBe('link');
    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBeNull();
  });

  it('should restore confirmed trimble link and emit reverted payload on cancelChangeTrimbleConnectProject', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.confirmedTrimbleProjectId.set('tc-project-1');
    component.form.controls.trimbleConnectMode.setValue('create');
    component.form.controls.trimbleConnectLinkedProjectId.setValue(null);
    component.isChoosingTrimbleConnectProject.set(true);

    component.cancelChangeTrimbleConnectProject();

    expect(component.isChoosingTrimbleConnectProject()).toBe(false);
    expect(component.form.controls.trimbleConnectMode.value).toBe('link');
    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBe('tc-project-1');
    expect(emitSpy).toHaveBeenCalled();
    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnectLinkedProjectId']).toBe('tc-project-1');
  });

  it('should preserve confirmed trimble region on cancel when tcProjects are unavailable', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([] as never[]);
    fixture.componentRef.setInput('project', {
      id: 'project-1',
      trimbleConnect: { projectId: 'tc-project-1', region: 'us-east-1' },
    });
    fixture.detectChanges();

    component.changeTrimbleConnectProject();
    component.cancelChangeTrimbleConnectProject();

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-1', region: 'us-east-1' });
  });

  it('should update confirmed trimble project id from updateProjectSuccess when ids match', () => {
    fixture.componentRef.setInput('project', { id: 'project-1' });
    fixture.detectChanges();

    updateProjectSuccessSubject.next({
      project: {
        id: 'project-1',
        trimbleConnect: { projectId: 'tc-project-2' },
      },
    });

    expect(component.confirmedTrimbleProjectId()).toBe('tc-project-2');
    expect(component.isChoosingTrimbleConnectProject()).toBe(false);
  });

  it('should ignore updateProjectSuccess when emitted project id is undefined', () => {
    fixture.componentRef.setInput('project', { id: undefined });
    fixture.detectChanges();
    component.confirmedTrimbleProjectId.set('keep-current');

    updateProjectSuccessSubject.next({
      project: {
        id: undefined,
        trimbleConnect: { projectId: 'tc-project-2' },
      },
    });

    expect(component.confirmedTrimbleProjectId()).toBe('keep-current');
  });

  it('should only load tc projects on init when chooser is visible', () => {
    const guardedFixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
    guardedFixture.componentRef.setInput('project', {
      id: 'project-1',
      trimbleConnect: { projectId: 'tc-project-1', region: 'us-east-1' },
    });

    guardedFixture.detectChanges();

    expect(projectsFacadeMock.getTCProjects).not.toHaveBeenCalled();
    expect(sharedProjectsFacadeMock.loadCustomerProjects).not.toHaveBeenCalled();
  });

  it('should return null from connectedTrimbleProjectName when confirmedTrimbleProjectId is null', () => {
    component.confirmedTrimbleProjectId.set(null);

    expect(component.connectedTrimbleProjectName()).toBeNull();
  });

  it('should show trimble connect chooser when isChoosingTrimbleConnectProject is true even if confirmedId exists', () => {
    component.confirmedTrimbleProjectId.set('tc-project-1');
    component.isChoosingTrimbleConnectProject.set(true);

    expect(component.showTrimbleConnectChooser()).toBe(true);
  });

  it('should show trimble connect chooser when confirmedTrimbleProjectId is null and not choosing', () => {
    component.confirmedTrimbleProjectId.set(null);
    component.isChoosingTrimbleConnectProject.set(false);

    expect(component.showTrimbleConnectChooser()).toBe(true);
  });

  it('should not show trimble connect chooser when confirmed id exists and not choosing', () => {
    component.confirmedTrimbleProjectId.set('tc-project-1');
    component.isChoosingTrimbleConnectProject.set(false);

    expect(component.showTrimbleConnectChooser()).toBe(false);
  });

});
