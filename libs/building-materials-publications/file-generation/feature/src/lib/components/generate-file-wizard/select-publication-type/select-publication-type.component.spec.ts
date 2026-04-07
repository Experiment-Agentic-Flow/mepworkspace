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
    expect((component as any).title).toBe(FILE_GENERATION_WIZARD_STEPS.publicationType);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.select-publication-type-title');

    expect(titleElement?.textContent?.trim()).toBe(FILE_GENERATION_WIZARD_STEPS.publicationType);
  });

  it('should request publication types on init', () => {
    expect(fileGenerationFacadeMock.getPublicationTypes).toHaveBeenCalled();
  });

  it('should not update publication types when facade emits empty list', () => {
    publicationTypesSubject.next([]);

    expect(component.publicationTypes()).toEqual([]);
  });

  it('should ignore null publication types emission', () => {
    publicationTypesSubject.next(null as unknown as PublicationType[]);

    expect(component.publicationTypes()).toBeNull();
    expect(component.loading()).toBe(true);
  });

  it('should set loading to false after publication types are emitted', () => {
    expect(component.loading()).toBe(true);

    publicationTypesSubject.next([edType, esType]);
    fixture.detectChanges();

    expect(component.loading()).toBe(false);
  });

  it('should render a radio button for each publication type', () => {
    publicationTypesSubject.next([edType, esType]);
    fixture.detectChanges();

    const radioButtons = fixture.nativeElement.querySelectorAll('modus-wc-radio');

    expect(radioButtons.length).toBe(2);
    expect((radioButtons[0] as any).label).toBe('ED (Electrical Distributor Price Directory)');
    expect((radioButtons[1] as any).label).toBe('ES (Electrical Supplies Price Directory)');
  });

  it('should emit selected publication type', () => {
    const emitSpy = jest.spyOn(component.publicationTypeSelected, 'emit');
    publicationTypesSubject.next([edType, esType]);

    component.publicationTypeChanged(edType);

    expect(emitSpy).toHaveBeenCalledWith(edType);
  });

  it('should return false when calls isSelected and selectedValue input is not set', () => {
    fixture.componentRef.setInput('selectedValue', undefined);
    fixture.detectChanges();

    expect(component.isSelected(edType)).toBe(false);
  });

  it('should return true when calls isSelected and publication type matches selectedValue input', () => {
    fixture.componentRef.setInput('selectedValue', edType);
    fixture.detectChanges();

    expect(component.isSelected(edType)).toBe(true);
  });

  it('should return false when calls isSelected and publication type does not match selectedValue input', () => {
    fixture.componentRef.setInput('selectedValue', edType);
    fixture.detectChanges();

    expect(component.isSelected(esType)).toBe(false);
  });
});
