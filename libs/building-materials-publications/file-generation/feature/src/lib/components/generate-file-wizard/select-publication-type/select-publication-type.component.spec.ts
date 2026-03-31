import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  FILE_GENERATION_WIZARD_STEPS,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { Subject } from 'rxjs';
import { SelectPublicationTypeComponent } from './select-publication-type.component';

describe('SelectPublicationTypeComponent', () => {
  let fixture: ComponentFixture<SelectPublicationTypeComponent>;
  let component: SelectPublicationTypeComponent;
  let publicationTypesSubject: Subject<PublicationType[]>;
  let fileGenerationFacadeMock: {
    getPublicationTypes: jest.Mock;
    publicationTypes$: Subject<PublicationType[]>;
  };

  const edType: PublicationType = {
    publicationKey: 1,
    shortName: 'ED',
    name: 'Electrical Distributor Price Directory',
  };

  const esType: PublicationType = {
    publicationKey: 2,
    shortName: 'ES',
    name: 'Electrical Supplies Price Directory',
  };

  const customPublicationType: PublicationType = {
    publicationKey: null,
    shortName: 'EDES',
    name: 'ED + ES',
  };

  beforeEach(async () => {
    publicationTypesSubject = new Subject<PublicationType[]>();
    fileGenerationFacadeMock = {
      getPublicationTypes: jest.fn(),
      publicationTypes$: publicationTypesSubject,
    };

    await TestBed.configureTestingModule({
      imports: [SelectPublicationTypeComponent],
      providers: [{ provide: FileGenerationFacade, useValue: fileGenerationFacadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectPublicationTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize title from wizard step metadata', () => {
    expect((component as any).title).toBe(FILE_GENERATION_WIZARD_STEPS.selectPublicationType);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.select-publication-type-title');

    expect(titleElement?.textContent?.trim()).toBe(FILE_GENERATION_WIZARD_STEPS.selectPublicationType);
  });

  it('should request publication types on init', () => {
    expect(fileGenerationFacadeMock.getPublicationTypes).toHaveBeenCalled();
  });

  it('should add custom publication type (ED + ES) option when facade emits publication types', () => {
    publicationTypesSubject.next([edType, esType]);

    expect(component.publicationTypes()).toEqual([customPublicationType, edType, esType]);
  });

  it('should not update publication types when facade emits empty list', () => {
    publicationTypesSubject.next([]);

    expect(component.publicationTypes()).toEqual([]);
  });

  it('should ignore null publication types emission', () => {
    publicationTypesSubject.next(null as unknown as PublicationType[]);

    expect(component.publicationTypes()).toEqual([]);
    expect(component.loading()).toBe(true);
  });

  it('should build label with short name for regular publication type', () => {
    expect(component.buildRadioButtonLabel(edType)).toBe('ED (Electrical Distributor Price Directory)');
  });

  it('should build label without short name for ED + ES option', () => {
    expect(component.buildRadioButtonLabel(customPublicationType)).toBe('ED + ES');
  });

  it('should emit selected publication type', () => {
    const emitSpy = jest.spyOn(component.publicationTypeSelected, 'emit');
    component.publicationTypes.set([edType, esType, customPublicationType]);

    component.publicationTypeChanged(edType);

    expect(emitSpy).toHaveBeenCalledWith([edType]);
  });

  it('should emit only ED + ES publication types', () => {
    const emitSpy = jest.spyOn(component.publicationTypeSelected, 'emit');
    component.publicationTypes.set([edType, esType, customPublicationType]);

    component.publicationTypeChanged(customPublicationType);

    expect(emitSpy).toHaveBeenCalledWith([edType, esType]);
  });
});
