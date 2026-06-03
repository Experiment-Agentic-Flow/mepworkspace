import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  ExportParameters,
  FieldSet,
  WIZARD_STEPS_TITLE,
  Format,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { Subject } from 'rxjs';
import { ExportParametersComponent } from './export-parameters.component';

describe('ExportParametersComponent', () => {
  let fixture: ComponentFixture<ExportParametersComponent>;
  let component: ExportParametersComponent;
  let formatsSubject: Subject<Format[]>;
  let fieldSetsSubject: Subject<FieldSet[]>;
  let fileGenerationFacadeMock: {
    getFormats: jest.Mock;
    getFieldSets: jest.Mock;
    formats$: Subject<Format[]>;
    fieldSets$: Subject<FieldSet[]>;
  };

  const mockFormat: Format = { key: 1, name: 'Format A' };
  const mockFieldSet: FieldSet = { key: 2, name: 'FieldSet B' };

  beforeEach(async () => {
    jest.resetAllMocks();

    formatsSubject = new Subject<Format[]>();
    fieldSetsSubject = new Subject<FieldSet[]>();

    fileGenerationFacadeMock = {
      getFormats: jest.fn(),
      getFieldSets: jest.fn(),
      formats$: formatsSubject,
      fieldSets$: fieldSetsSubject,
    };

    await TestBed.configureTestingModule({
      imports: [ExportParametersComponent],
      providers: [{ provide: FileGenerationFacade, useValue: fileGenerationFacadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportParametersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize title from wizard step metadata', () => {
    expect((component as any).title).toBe(WIZARD_STEPS_TITLE.exportParameters);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.export-parameters-title');

    expect(titleElement?.textContent?.trim()).toBe(WIZARD_STEPS_TITLE.exportParameters);
  });

  it('should request formats and fieldSets on init', () => {
    expect(fileGenerationFacadeMock.getFormats).toHaveBeenCalled();
    expect(fileGenerationFacadeMock.getFieldSets).toHaveBeenCalled();
  });

  it('should be loading when formats and fieldSets are not yet available', () => {
    expect(component.loading()).toBe(true);
  });

  it('should not be loading when formats and fieldSets are available', () => {
    formatsSubject.next([mockFormat]);
    fieldSetsSubject.next([mockFieldSet]);

    expect(component.loading()).toBe(false);
  });

  it('should still be loading when only fieldSets have arrived', () => {
    fieldSetsSubject.next([mockFieldSet]);

    expect(component.loading()).toBe(true);
  });

  it('should still be loading when only formats have arrived', () => {
    formatsSubject.next([mockFormat]);

    expect(component.loading()).toBe(true);
  });

  it('should return empty array for formatsOptions when formats are not yet available', () => {
    expect(component.formatsOptions()).toEqual([]);
  });

  it('should map formats to select options', () => {
    formatsSubject.next([mockFormat]);

    expect(component.formatsOptions()).toEqual([{ label: 'Format A', value: '1' }]);
  });

  it('should return empty array for fieldSetsOptions when fieldSets are not yet available', () => {
    expect(component.fieldSetsOptions()).toEqual([]);
  });

  it('should map fieldSets to select options', () => {
    fieldSetsSubject.next([mockFieldSet]);

    expect(component.fieldSetsOptions()).toEqual([{ label: 'FieldSet B', value: '2' }]);
  });

  it('should return empty array for publicationTypeOptions when value is null', () => {
    expect(component.publicationTypeOptions()).toEqual([]);
  });

  it('should return publication type option for publicationTypeOptions when publicationType is set', () => {
    const publicationType = 'ED';
    fixture.componentRef.setInput('value', { publicationType } as ExportParameters);

    expect(component.publicationTypeOptions()).toEqual([{ label: publicationType, value: publicationType }]);
  });

  it('should return null for formFieldsErrors when errors input is null', () => {
    expect(component.formFieldsErrors()).toBeNull();
  });

  it('should map field errors to feedback props when errors input is set', () => {
    fixture.componentRef.setInput('errors', {
      ManufacturerName: ['Manufacturer is required'],
      FormatId: ['Format is required', 'Format is invalid'],
    });

    expect(component.formFieldsErrors()).toEqual({
      ManufacturerName: {
        level: 'error',
        message: 'Manufacturer is required',
      },
      FormatId: {
        level: 'error',
        message: 'Format is required, Format is invalid',
      },
    });
  });

  it('should return empty object for formFieldsErrors when errors input is empty object', () => {
    fixture.componentRef.setInput('errors', {});

    expect(component.formFieldsErrors()).toEqual({});
  });

  it('should emit changed field on inputChanged', () => {
    const emitSpy = jest.spyOn(component.exportParametersChanged, 'emit');
    const mockEvent = { target: { name: 'section', value: '100' } } as unknown as CustomEvent;

    component.inputChanged(mockEvent);

    expect(emitSpy).toHaveBeenCalledWith({ section: '100' });
  });
});
