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

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ProjectWizardBasicsComponent } from '../../project-wizard/project-wizard-basics/project-wizard-basics.component';
import { ProjectWizardDraft } from '../../project-wizard/project-wizard/project-wizard.models';
import { ProjectEditorBasicsComponent } from './project-editor-basics.component';

@Component({
  selector: 'fabui-project-wizard-basics',
  standalone: true,
  template: '',
})
class MockProjectWizardBasicsComponent {
  @Input() project!: Partial<ProjectWizardDraft>;
  @Output() valueChange = new EventEmitter<Partial<ProjectWizardDraft>>();
  @Output() validityChange = new EventEmitter<boolean>();
}

describe('ProjectEditorBasicsComponent', () => {
  let component: ProjectEditorBasicsComponent;
  let fixture: ComponentFixture<ProjectEditorBasicsComponent>;
  let childComponent: MockProjectWizardBasicsComponent;

  beforeEach(async () => {
    TestBed.overrideComponent(ProjectEditorBasicsComponent, {
      remove: { imports: [ProjectWizardBasicsComponent] },
      add: { imports: [MockProjectWizardBasicsComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [ProjectEditorBasicsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectEditorBasicsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();

    childComponent = fixture.debugElement.query(By.directive(MockProjectWizardBasicsComponent)).componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should pass project input to child component when project changes', () => {
    const project: Partial<ProjectWizardDraft> = { jobName: 'Test Project' };

    fixture.componentRef.setInput('project', project);
    fixture.detectChanges();

    expect(childComponent.project).toEqual(project);
  });

  it('should emit valueChange when child emits valueChange', () => {
    const valueChangeSpy = jest.spyOn(component.valueChange, 'emit');
    const updatedProject: Partial<ProjectWizardDraft> = { jobName: 'Updated Project' };

    childComponent.valueChange.emit(updatedProject);

    expect(valueChangeSpy).toHaveBeenCalledWith(updatedProject);
  });

  it('should emit validityChange when child emits validityChange', () => {
    const validityChangeSpy = jest.spyOn(component.validityChange, 'emit');

    childComponent.validityChange.emit(true);

    expect(validityChangeSpy).toHaveBeenCalledWith(true);
  });
});
