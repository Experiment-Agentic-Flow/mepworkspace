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

import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectWizardPageComponent } from './project-wizard-page.component';

@Component({
  selector: 'fabui-project-wizard',
  standalone: true,
  template: '<div data-testid="project-wizard-stub"></div>',
})
class MockProjectWizardComponent {}

describe('ProjectWizardPageComponent', () => {
  let component: ProjectWizardPageComponent;
  let fixture: ComponentFixture<ProjectWizardPageComponent>;

  beforeEach(async () => {
    TestBed.overrideComponent(ProjectWizardPageComponent, {
      set: {
        imports: [MockProjectWizardComponent],
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardPageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectWizardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the project wizard child component', () => {
    const wizard = fixture.nativeElement.querySelector('[data-testid="project-wizard-stub"]');
    expect(wizard).toBeTruthy();
  });

  it('should render the page layout container', () => {
    const container = fixture.nativeElement.querySelector('.project-wizard__layout-container');
    expect(container).toBeTruthy();
  });
});
