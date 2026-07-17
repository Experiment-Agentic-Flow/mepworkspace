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
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { ProjectWizardTagsComponent } from './project-wizard-tags.component';

describe('ProjectWizardTagsComponent', () => {
  let component: ProjectWizardTagsComponent;
  let fixture: ComponentFixture<ProjectWizardTagsComponent>;
  let tagsSubject: BehaviorSubject<string[]>;
  let loadingSubject: BehaviorSubject<boolean>;
  let tagsFacadeMock: { tags$: BehaviorSubject<string[]>; loading$: BehaviorSubject<boolean>; getTags: jest.Mock };

  beforeEach(async () => {
    tagsSubject = new BehaviorSubject<string[]>([]);
    loadingSubject = new BehaviorSubject<boolean>(false);
    tagsFacadeMock = {
      tags$: tagsSubject,
      loading$: loadingSubject,
      getTags: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardTagsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: TagsFacade,
          useValue: tagsFacadeMock,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectWizardTagsComponent);
    fixture.componentRef.setInput('project', { tags: ['Alpha'] });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add a new tag and trim input', () => {
    component.form.controls.tag.setValue('  Beta  ');

    component.addTag();

    expect(component.tags()).toEqual(['Alpha', 'Beta']);
  });

  it('should not add duplicate tags (case-insensitive)', () => {
    component.form.controls.tag.setValue('alpha');

    component.addTag();

    expect(component.tags()).toEqual(['Alpha']);
  });

  it('should remove a tag', () => {
    component.removeTag('Alpha');

    expect(component.tags()).toEqual([]);
  });

  it('should add tag on Enter key', () => {
    component.form.controls.tag.setValue('Gamma');

    component.onTagInputKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(component.tags()).toEqual(['Alpha', 'Gamma']);
  });

  it('should request tag suggestions when typing', fakeAsync(() => {
    component.form.controls.tag.setValue('bolt');

    tick(200);

    expect(tagsFacadeMock.getTags).toHaveBeenCalledWith({
      tagType: 'Project',
      query: 'bolt',
      pageIndex: 0,
      pageSize: 10,
    });
  }));

  it('should compute suggestions excluding existing tags', fakeAsync(() => {
    tagsSubject.next(['Alpha', 'Gamma', 'Delta']);
    component.form.controls.tag.setValue('a');

    tick(200);

    expect(component.suggestions()).toEqual(['Gamma', 'Delta']);
  }));

  it('should add a tag when selecting a suggestion', () => {
    component.selectSuggestion('Delta');

    expect(component.tags()).toEqual(['Alpha', 'Delta']);
    expect(component.form.controls.tag.value).toBe('');
    expect(component.tagQuery()).toBe('');
  });

  it('should not add more than 5 tags', () => {
    component.tags.set(['One', 'Two', 'Three', 'Four', 'Five']);
    fixture.detectChanges();
    component.form.controls.tag.setValue('Six', { emitEvent: false });

    component.addTag();

    expect(component.tags()).toEqual(['One', 'Two', 'Three', 'Four', 'Five']);
  });

  it('should disable tag input when max tags are reached and enable when below max', () => {
    component.tags.set(['One', 'Two', 'Three', 'Four', 'Five']);
    fixture.detectChanges();

    expect(component.form.controls.tag.disabled).toBe(true);

    component.removeTag('Five');
    fixture.detectChanges();

    expect(component.form.controls.tag.enabled).toBe(true);
  });

  it('should return no suggestions when max tags are reached', fakeAsync(() => {
    tagsSubject.next(['Alpha', 'Gamma', 'Delta']);
    component.tags.set(['One', 'Two', 'Three', 'Four', 'Five']);
    component.form.controls.tag.setValue('a');

    tick(200);

    expect(component.suggestions()).toEqual([]);
    expect(tagsFacadeMock.getTags).toHaveBeenCalledTimes(0);
  }));

  it('should cap tag value to 20 characters when adding', () => {
    component.form.controls.tag.setValue('abcdefghijklmnopqrstuv');

    component.addTag();

    expect(component.tags()).toEqual(['Alpha', 'abcdefghijklmnopqrst']);
  });
});
