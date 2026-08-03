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
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { TCProject } from '@hcworkspace/fabui/projects/models';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import { GeneralContractorService } from '@hcworkspace/fabui/shared/settings/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { ProjectWizardBasicsComponent } from './project-wizard-basics.component';

describe('ProjectWizardBasicsComponent', () => {
  let component: ProjectWizardBasicsComponent;
  let fixture: ComponentFixture<ProjectWizardBasicsComponent>;
  let picklist$: BehaviorSubject<any[]>;
  let tcProjects$: BehaviorSubject<TCProject[]>;
  let latestProjectColor$: Subject<string | null>;
  let projectsFacadeMock: {
    tcProjects$: ReturnType<BehaviorSubject<TCProject[]>['asObservable']>;
    latestProjectColor$: ReturnType<BehaviorSubject<string | null>['asObservable']>;
    getLatestProjectColor: jest.Mock;
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    picklist$ = new BehaviorSubject<any[]>([]);
    tcProjects$ = new BehaviorSubject<TCProject[]>([]);
    latestProjectColor$ = new Subject<string | null>();
    projectsFacadeMock = {
      tcProjects$: tcProjects$.asObservable(),
      latestProjectColor$: latestProjectColor$.asObservable(),
      getLatestProjectColor: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardBasicsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: PickListFacade,
          useValue: {
            getPickList: jest.fn(),
            picklist$: picklist$.asObservable(),
          },
        },
        {
          provide: ProjectsFacade,
          useValue: projectsFacadeMock,
        },
        {
          provide: GeneralContractorService,
          useValue: {
            searchGeneralContractors: jest.fn().mockReturnValue(new BehaviorSubject([]).asObservable()),
            createGeneralContractor: jest.fn(),
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectWizardBasicsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request latest project color on init', () => {
    expect(projectsFacadeMock.getLatestProjectColor).toHaveBeenCalledTimes(1);
  });

  it('should default to the next sequential palette color after latest color emission', () => {
    latestProjectColor$.next('#E6194B');
    fixture.detectChanges();

    expect(component.form.controls.color.value).toBe('#2E7D32');
  });

  it('should wrap sequential color to first palette color when latest is final palette entry', () => {
    latestProjectColor$.next('#707070');
    fixture.detectChanges();

    expect(component.form.controls.color.value).toBe('#E6194B');
  });

  it('should compose project number from prefix, sequence, and suffix', () => {
    component.form.controls.prefix.setValue('ab');
    component.form.controls.sequence.setValue('12');
    component.form.controls.suffix.setValue('cd');

    expect(component.form.controls.number.value).toBe('AB-12-CD');
  });

  it('should compose project number using current form value by default', () => {
    component.form.controls.prefix.setValue('xy');
    component.form.controls.sequence.setValue('34');

    const result = (component as unknown as { composeProjectNumber: () => string | null }).composeProjectNumber();

    expect(result).toBe('XY-34');
  });

  it('should return null project number when all parts are empty', () => {
    component.form.controls.prefix.setValue('   ');
    component.form.controls.sequence.setValue(null);
    component.form.controls.suffix.setValue('');

    const result = (component as unknown as { composeProjectNumber: () => string | null }).composeProjectNumber();

    expect(result).toBeNull();
  });

  it('should format date to yyyy-mm-dd', () => {
    const result = component.inputValueFromDateObject(new Date(Date.UTC(2024, 0, 5)));

    expect(result).toBe('2024-01-05');
  });

  it('should clear projectPhoto for non-image files', () => {
    const file = new File(['data'], 'notes.txt', { type: 'text/plain' });
    const fileList = {
      0: file,
      length: 1,
      item: (index: number) => (index === 0 ? file : null),
    } as unknown as FileList;

    component.form.controls.projectPhoto.setValue('existing');
    component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

    expect(component.form.controls.projectPhoto.value).toBeNull();
  });

  it('should clear projectPhoto on delete click', () => {
    component.form.controls.projectPhoto.setValue('data:image/png;base64,abc');

    component.onPhotoDeleteClick(new Event('click'));

    expect(component.form.controls.projectPhoto.value).toBeNull();
  });

  it('should use status fallback options when picklists are empty', () => {
    const options = component.statusOptions();

    expect(options).toEqual([{ label: '', value: '' }]);
  });

  it('should return fallback options when a picklist is empty', () => {
    const fallback: PickListItem[] = [{ value: 'Fallback' } as PickListItem];

    const options = (
      component as unknown as {
        buildOptions: (name: 'status', fallback: PickListItem[]) => PickListItem[];
      }
    ).buildOptions('status', fallback);

    expect(options).toEqual([
      { label: '', value: '' },
      { label: 'Fallback', value: 'Fallback' },
    ]);
  });

  it('should use picklist items when provided', () => {
    const items: PickListItem[] = [{ value: 'Custom' } as PickListItem];
    component.picklists.set({ status: items });

    expect(component.statusOptions()).toEqual([
      { label: '', value: '' },
      { label: 'Custom', value: 'Custom' },
    ]);
  });

  it('should map picklist stream values for all option groups', () => {
    const projectTypeItems: PickListItem[] = [{ value: 'Fabrication' } as PickListItem];
    const shopItems: PickListItem[] = [{ value: 'Shop A' } as PickListItem];

    picklist$.next([
      { name: 'projectType', items: projectTypeItems },
      { name: 'shopOption', items: shopItems },
      { name: undefined, items: [{ value: 'ignored' }] },
    ]);

    const emptyOpt = { label: '', value: '' };
    expect(component.projectTypeOptions()).toEqual([emptyOpt, { label: 'Fabrication', value: 'Fabrication' }]);
    expect(component.shopOptions()).toEqual([emptyOpt, { label: 'Shop A', value: 'Shop A' }]);
  });

  it('should filter out items with empty value in buildOptions', () => {
    const items: PickListItem[] = [{ value: '' } as PickListItem, { value: 'Valid' } as PickListItem];
    component.picklists.set({ status: items });

    expect(component.statusOptions()).toEqual([
      { label: '', value: '' },
      { label: 'Valid', value: 'Valid' },
    ]);
  });

  it('should use item label in buildOptions when provided', () => {
    const items: PickListItem[] = [{ value: 'st1', label: 'Status One' } as PickListItem];
    component.picklists.set({ status: items });

    expect(component.statusOptions()).toEqual([
      { label: '', value: '' },
      { label: 'Status One', value: 'st1' },
    ]);
  });

  it('should return undefined from getFeedback when control is not dirty or touched', () => {
    const t = (key: string) => key;

    expect(component.getFeedback('name', t)).toBeUndefined();
  });

  it('should return error feedback from getFeedback when control has errors and is touched', () => {
    const t = (key: string) => key;
    component.form.controls.name.markAsTouched();
    component.form.controls.name.setErrors({ required: true });

    const feedback = component.getFeedback('name', t);

    expect(feedback).toBeDefined();
  });

  it('should map draft ISO dates to local Date values when project input changes', () => {
    fixture.componentRef.setInput('project', {
      name: 'Project B',
      prefix: 'zz',
      sequence: '9',
      suffix: 'x',
      startDate: '2024-02-10T00:00:00.000Z',
      estimatedCompletion: '2024-03-01T00:00:00.000Z',
    });
    fixture.detectChanges();

    expect(component.form.controls.number.value).toBe('ZZ-9-X');
    expect(component.form.controls.startDate.value).toBe('2024-02-10');
    expect(component.form.controls.estimatedCompletion.value).toBe('2024-03-01');
  });

  it('should leave start date empty when draft startDate is missing', () => {
    const draft: any = { name: 'No start date' };

    fixture.componentRef.setInput('project', draft);
    fixture.detectChanges();

    expect(draft.startDate).toBeUndefined();
    expect(component.form.controls.startDate.value).toBeNull();
  });

  it('should sync Corsa fields from selected TC project and preserve explicit draft dates', () => {
    tcProjects$.next([
      {
        id: 'tc-1',
        name: 'TC Name',
        description: 'TC Desc',
        thumbnailUrl: 'thumb.png',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-12-31T00:00:00.000Z',
      } as TCProject,
    ]);

    const draft: any = {
      trimbleConnect: { projectId: 'tc-1', region: 'us-east-1' },
      startDate: '2025-01-15T00:00:00.000Z',
      estimatedCompletion: '2025-02-20T00:00:00.000Z',
    };

    const syncFixture = TestBed.createComponent(ProjectWizardBasicsComponent);
    syncFixture.componentRef.setInput('project', draft);
    syncFixture.detectChanges();

    expect(draft.name).toBe('TC Name');
    expect(draft.description).toBe('TC Desc');
    expect(draft.projectPhoto).toBe('thumb.png');
    expect(draft.startDate).toBe('2025-01-15T00:00:00.000Z');
    expect(draft.estimatedCompletion).toBe('2025-02-20T00:00:00.000Z');
  });

  it('should normalize color changes', () => {
    component.onColorChange('  #fff  ');
    expect(component.form.controls.color.value).toBe('#fff');

    component.onColorChange('   ');
    expect(component.form.controls.color.value).toBeNull();

    (component as unknown as { onColorChange: (color: string | null) => void }).onColorChange(null);
    expect(component.form.controls.color.value).toBeNull();
  });

  it('should clear projectPhoto when no file is provided', () => {
    const fileList = { length: 0, item: () => null } as unknown as FileList;
    component.form.controls.projectPhoto.setValue('existing');

    component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

    expect(component.form.controls.projectPhoto.value).toBeNull();
  });

  it('should set projectPhoto to null when file reader result is not a string', () => {
    const originalFileReader = globalThis.FileReader;
    class MockFileReader {
      result: string | ArrayBuffer | null = null;
      onload: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null = null;
      onerror: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null = null;
      readAsDataURL = () => {
        this.result = new ArrayBuffer(8);
        this.onload?.call(this as unknown as FileReader, new ProgressEvent('load') as ProgressEvent<FileReader>);
      };
    }
    globalThis.FileReader = MockFileReader as unknown as typeof FileReader;

    const file = new File(['data'], 'image.png', { type: 'image/png' });
    const fileList = {
      0: file,
      length: 1,
      item: (index: number) => (index === 0 ? file : null),
    } as unknown as FileList;

    component.form.controls.projectPhoto.setValue('existing');
    component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

    expect(component.form.controls.projectPhoto.value).toBeNull();

    globalThis.FileReader = originalFileReader;
  });

  it('should no-op on photo preview click', () => {
    component.form.controls.projectPhoto.setValue('data:image/png;base64,abc');

    component.onPhotoPreviewClick(new Event('click'));

    expect(component.form.controls.projectPhoto.value).toBe('data:image/png;base64,abc');
  });

  it('should set projectPhoto when a valid image is provided', () => {
    const originalFileReader = globalThis.FileReader;
    class MockFileReader {
      result: string | ArrayBuffer | null = null;
      onload: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null = null;
      onerror: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null = null;
      readAsDataURL = () => {
        this.result = 'data:image/png;base64,abc';
        this.onload?.call(this as unknown as FileReader, new ProgressEvent('load') as ProgressEvent<FileReader>);
      };
    }
    globalThis.FileReader = MockFileReader as unknown as typeof FileReader;

    const file = new File(['data'], 'image.png', { type: 'image/png' });
    const fileList = {
      0: file,
      length: 1,
      item: (index: number) => (index === 0 ? file : null),
    } as unknown as FileList;

    component.form.controls.projectPhoto.setValue(null);
    component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

    expect(component.form.controls.projectPhoto.value).toBe('data:image/png;base64,abc');

    globalThis.FileReader = originalFileReader;
  });

  it('should clear projectPhoto when FileReader errors', () => {
    const originalFileReader = globalThis.FileReader;
    class MockFileReader {
      result: string | ArrayBuffer | null = null;
      onload: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null = null;
      onerror: ((this: FileReader, ev: ProgressEvent<FileReader>) => any) | null = null;
      readAsDataURL = () => {
        this.onerror?.call(this as unknown as FileReader, new ProgressEvent('error') as ProgressEvent<FileReader>);
      };
    }
    globalThis.FileReader = MockFileReader as unknown as typeof FileReader;

    const file = new File(['data'], 'image.png', { type: 'image/png' });
    const fileList = {
      0: file,
      length: 1,
      item: (index: number) => (index === 0 ? file : null),
    } as unknown as FileList;

    component.form.controls.projectPhoto.setValue('existing');
    component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

    expect(component.form.controls.projectPhoto.value).toBeNull();

    globalThis.FileReader = originalFileReader;
  });

  it('should emit mapped dates and project number on value change', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.patchValue({
      name: 'Project A',
      description: 'Desc',
      projectType: 'Type',
      prefix: 'ab',
      sequence: '12',
      startDate: '2024-02-10T00:00:00.000Z',
      estimatedCompletion: '2024-03-01T00:00:00.000Z',
    });

    const lastCall = emitSpy.mock.calls[emitSpy.mock.calls.length - 1]?.[0];
    expect(lastCall?.number).toBe('AB-12');
    expect(lastCall?.startDate).toBe('2024-02-10T00:00:00.000Z');
    expect(lastCall?.estimatedCompletion).toBe('2024-03-01T00:00:00.000Z');
  });

  it('should emit null mapped dates when date fields are not set', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.patchValue({
      name: 'Project C',
      description: 'Desc',
      projectType: 'Type',
      startDate: null,
      estimatedCompletion: null,
      prefix: null,
      sequence: null,
      suffix: null,
    });

    const lastCall = emitSpy.mock.calls[emitSpy.mock.calls.length - 1]?.[0];
    expect(lastCall?.number).toBeNull();
    expect(lastCall?.startDate).toBeNull();
    expect(lastCall?.estimatedCompletion).toBeNull();
  });

  it('should emit selected general contractor from form value', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.patchValue({
      generalContractor: {
        id: 'gc-1',
        name: 'Alpha Mechanical',
      },
    });

    const lastCall = emitSpy.mock.calls[emitSpy.mock.calls.length - 1]?.[0];
    expect(lastCall?.generalContractor).toEqual({
      id: 'gc-1',
      name: 'Alpha Mechanical',
    });
  });
});
