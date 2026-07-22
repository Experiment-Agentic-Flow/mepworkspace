import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { WIZARD_STEPS_TITLE, Manufacturer } from '@hcworkspace/building-materials-publications/file-generation/model';
import { Subject } from 'rxjs';
import { DevextremeDatagridUtils } from '../../../utils';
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
    jest.resetAllMocks();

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

  it('should do nothing in resetFilters when dataGrid is not available', () => {
    const clearAllFiltersSpy = jest.spyOn(DevextremeDatagridUtils, 'clearAllFilters');
    const clearAllSortingSpy = jest.spyOn(DevextremeDatagridUtils, 'clearAllSorting');

    expect(() => component.resetFilters()).not.toThrow();
    expect(clearAllFiltersSpy).toHaveBeenCalledWith(undefined);
    expect(clearAllSortingSpy).toHaveBeenCalledWith(undefined);
    expect((component as any).isFilterSortingApplied()).toBe(false);
  });

  it('should clear filters and update state in resetFilters when dataGrid is available', () => {
    const clearAllFiltersSpy = jest.spyOn(DevextremeDatagridUtils, 'clearAllFilters');
    const clearAllSortingSpy = jest.spyOn(DevextremeDatagridUtils, 'clearAllSorting');
    const dataGridMock = { instance: {} };
    (component as any).dataGrid = dataGridMock;

    component.resetFilters();

    expect(clearAllFiltersSpy).toHaveBeenCalledWith(dataGridMock);
    expect(clearAllSortingSpy).toHaveBeenCalledWith(dataGridMock);
    expect((component as any).isFilterSortingApplied()).toBe(false);
  });

  it('should set isFilterSortingApplied to true when a filter is active', () => {
    const dataGridMock = { instance: {} };
    (component as any).dataGrid = dataGridMock;
    jest.spyOn(DevextremeDatagridUtils, 'hasFilterApplied').mockReturnValue(true);
    jest.spyOn(DevextremeDatagridUtils, 'hasSortingApplied').mockReturnValue(false);

    (component as any).updateFilterSortingAppliedState();

    expect((component as any).isFilterSortingApplied()).toBe(true);
  });

  it('should set isFilterSortingApplied to false when no filter is active', () => {
    const dataGridMock = { instance: {} };
    (component as any).dataGrid = dataGridMock;
    jest.spyOn(DevextremeDatagridUtils, 'hasFilterApplied').mockReturnValue(false);
    jest.spyOn(DevextremeDatagridUtils, 'hasSortingApplied').mockReturnValue(false);

    (component as any).updateFilterSortingAppliedState();

    expect((component as any).isFilterSortingApplied()).toBe(false);
  });

  describe('ngAfterViewInit', () => {
    it('should register a mouseover capture listener on document', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

      component.ngAfterViewInit();

      expect(addEventListenerSpy).toHaveBeenCalledWith('mouseover', expect.any(Function), true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should remove the mouseover capture listener from document', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseover', expect.any(Function), true);
    });
  });

  describe('onHeaderFilterItemHover', () => {
    let item: HTMLElement;

    beforeEach(() => {
      item = document.createElement('div');
      item.classList.add('dx-item-content', 'dx-list-item-content');
      document.body.appendChild(item);
    });

    afterEach(() => {
      document.body.removeChild(item);
    });

    it('should set title when item text is truncated (scrollWidth > offsetWidth)', () => {
      Object.defineProperty(item, 'scrollWidth', { value: 300, configurable: true });
      Object.defineProperty(item, 'offsetWidth', { value: 200, configurable: true });
      item.innerText = 'Very long manufacturer name that overflows';

      (component as any).onHeaderFilterItemHover({ target: item } as unknown as MouseEvent);

      expect(item.title).toBe('Very long manufacturer name that overflows');
    });

    it('should clear title when item text is not truncated (scrollWidth <= offsetWidth)', () => {
      item.title = 'old title';
      Object.defineProperty(item, 'scrollWidth', { value: 100, configurable: true });
      Object.defineProperty(item, 'offsetWidth', { value: 200, configurable: true });
      item.innerText = 'Short';

      (component as any).onHeaderFilterItemHover({ target: item } as unknown as MouseEvent);

      expect(item.title).toBe('');
    });

    it('should do nothing when hovered element is not a filter list item', () => {
      const other = document.createElement('div');
      document.body.appendChild(other);

      expect(() =>
        (component as any).onHeaderFilterItemHover({ target: other } as unknown as MouseEvent)
      ).not.toThrow();

      document.body.removeChild(other);
    });
  });
});
