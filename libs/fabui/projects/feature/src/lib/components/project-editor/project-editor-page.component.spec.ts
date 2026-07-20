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
    ModusWcSkeleton: makeStub('modus-wc-skeleton'),
    ModusWcInputFeedback: makeStub('modus-wc-input-feedback'),
    ModusWcInputLabel: makeStub('modus-wc-input-label'),
    ModusWcModal: makeStub('modus-wc-modal'),
    ModusWcRadio: makeStub('modus-wc-radio'),
    ModusWcSelect: makeStub('modus-wc-select'),
    ModusWcTextInput: makeStub('modus-wc-text-input'),
    ModusWcTextarea: makeStub('modus-wc-textarea'),
    ModusWcMenu: makeStub('modus-wc-menu'),
    ModusWcMenuItem: makeStub('modus-wc-menu-item'),
    ModusWcAccordion: makeStub('modus-wc-accordion'),
    ModusWcCollapse: makeStub('modus-wc-collapse'),
  };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ProjectEditorPageComponent } from './project-editor-page.component';
import { ProjectEditorComponent } from './project-editor/project-editor.component';

@Component({
  selector: 'fabui-project-editor',
  standalone: true,
  template: '',
})
class MockProjectEditorComponent {}

describe('ProjectEditorPageComponent', () => {
  let component: ProjectEditorPageComponent;
  let fixture: ComponentFixture<ProjectEditorPageComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    TestBed.overrideComponent(ProjectEditorPageComponent, {
      remove: { imports: [ProjectEditorComponent] },
      add: { imports: [MockProjectEditorComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [ProjectEditorPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectEditorPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the page layout container', () => {
    const layout = fixture.debugElement.query(By.css('.project-editor__layout-container'));

    expect(layout).toBeTruthy();
  });

  it('should render the project editor child component', () => {
    const editor = fixture.debugElement.query(By.css('fabui-project-editor'));

    expect(editor).toBeTruthy();
  });
});
