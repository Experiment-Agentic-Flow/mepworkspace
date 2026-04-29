import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { WIZARD_STEPS_TITLE, Manufacturer } from '@hcworkspace/building-materials-publications/file-generation/model';
import { Subject } from 'rxjs';
import { SelectManufacturerComponent } from './select-manufacturer.component';

describe('SelectManufacturerComponent', () => {
  let fixture: ComponentFixture<SelectManufacturerComponent>;
  let component: SelectManufacturerComponent;
  let manufacturersSubject: Subject<Manufacturer[]>;
  let fileGenerationFacadeMock: {
    getManufacturers: jest.Mock;
    manufacturers$: Subject<Manufacturer[]>;
  };

  const manufacturer: Manufacturer = {
    docSelectKey: 1,
    publicationKey: 1,
    publicationType: 'ED',
    formatName: 'Format A',
    formatId: 1,
    fieldSetName: 'Field Set A',
    fieldSetId: 1,
    section: 'A',
    page: '1',
    manufacturerName: 'Test Manufacturer',
    manufacturerUCC: '12345',
    tscZone: 'T1',
    manufacturerZone: 'M1',
    issueDate: '2026-03-24',
  };

  beforeEach(async () => {
    manufacturersSubject = new Subject<Manufacturer[]>();
    fileGenerationFacadeMock = {
      getManufacturers: jest.fn(),
      manufacturers$: manufacturersSubject,
    };

    await TestBed.configureTestingModule({
      imports: [SelectManufacturerComponent],
      providers: [{ provide: FileGenerationFacade, useValue: fileGenerationFacadeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectManufacturerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize title from wizard step metadata', () => {
    expect((component as any).title).toBe(WIZARD_STEPS_TITLE.manufacturer);
  });

  it('should render title in heading', () => {
    const titleElement = fixture.nativeElement.querySelector('.select-manufacturer-title');

    expect(titleElement?.textContent?.trim()).toBe(WIZARD_STEPS_TITLE.manufacturer);
  });

  it('should request manufacturers when publicationKey input is set', () => {
    fixture.componentRef.setInput('publicationKey', manufacturer.publicationKey);
    fixture.detectChanges();

    expect(fileGenerationFacadeMock.getManufacturers).toHaveBeenCalledWith(manufacturer.publicationKey);
  });

  it('should not request manufacturers when publicationKey input is not set', () => {
    expect(fileGenerationFacadeMock.getManufacturers).not.toHaveBeenCalled();
  });

  it('should expose manufacturers from facade stream', () => {
    manufacturersSubject.next([manufacturer]);

    expect(component.manufacturers()).toEqual([manufacturer]);
  });

  it('should ignore null manufacturers emission', () => {
    manufacturersSubject.next(null as unknown as Manufacturer[]);

    expect(component.manufacturers()).toBeNull();
    expect(component.loading()).toBe(true);
  });

  it('should emit selected manufacturer on grid selection change', () => {
    const emitSpy = jest.spyOn(component.manufacturerSelected, 'emit');

    component.manufacturerChanged({ selectedRowsData: [manufacturer] } as any);

    expect(emitSpy).toHaveBeenCalledWith(manufacturer);
  });

  it('should update is filter applied state on content ready', () => {
    const gridInstanceMock = {
      getCombinedFilter: jest.fn().mockReturnValue(['filter']),
    };
    component.dataGrid = { instance: gridInstanceMock } as any;

    component.updateFilterAppliedState();

    expect(component.isFilterApplied()).toBe(true);
  });

  it('should reset filters and update is filter applied state', () => {
    const gridInstanceMock = {
      clearFilter: jest.fn(),
      clearSorting: jest.fn(),
      getCombinedFilter: jest.fn().mockReturnValue(null),
    };
    component.dataGrid = { instance: gridInstanceMock } as any;

    component.resetFilters();

    expect(gridInstanceMock.clearFilter).toHaveBeenCalled();
    expect(gridInstanceMock.clearSorting).toHaveBeenCalled();
    expect(component.isFilterApplied()).toBe(false);
  });

  it('should safely return when resetting filters without grid instance', () => {
    component.isFilterApplied.set(true);
    component.dataGrid = undefined as any;

    component.resetFilters();

    expect(component.isFilterApplied()).toBe(true);
  });
});
