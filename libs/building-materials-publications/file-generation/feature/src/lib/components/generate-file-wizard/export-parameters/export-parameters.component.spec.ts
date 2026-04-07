import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  ExportParameters,
  FieldSet,
  FILE_GENERATION_WIZARD_STEPS,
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
    expect((component as any).title).toBe(FILE_GENERATION_WIZARD_STEPS.exportParameters);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.export-parameters-title');

    expect(titleElement?.textContent?.trim()).toBe(FILE_GENERATION_WIZARD_STEPS.exportParameters);
  });

  it('should request formats and field sets on init', () => {
    expect(fileGenerationFacadeMock.getFormats).toHaveBeenCalled();
    expect(fileGenerationFacadeMock.getFieldSets).toHaveBeenCalled();
  });

  it('should be loading when formats and field sets are not yet available', () => {
    expect(component.loading()).toBe(true);
  });

  it('should not be loading when formats and field sets are available', () => {
    formatsSubject.next([mockFormat]);
    fieldSetsSubject.next([mockFieldSet]);

    expect(component.loading()).toBe(false);
  });

  it('should not be loading when only field sets have arrived', () => {
    fieldSetsSubject.next([mockFieldSet]);

    expect(component.loading()).toBe(false);
  });

  it('should map formats to select options', () => {
    formatsSubject.next([mockFormat]);

    expect(component.formatsOptions()).toEqual([{ label: 'Format A', value: '1' }]);
  });

  it('should map field sets to select options', () => {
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

  it('should emit changed field on inputChanged', () => {
    const emitSpy = jest.spyOn(component.exportParametersChanged, 'emit');
    const mockEvent = { target: { name: 'section', value: 'A' } } as unknown as CustomEvent;

    component.inputChanged(mockEvent);

    expect(emitSpy).toHaveBeenCalledWith({ section: 'A' });
  });
});
