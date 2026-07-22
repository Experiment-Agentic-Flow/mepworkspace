import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GridPaginationComponent } from '../grid-pagination/grid-pagination.component';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, NO_ERRORS_SCHEMA } from '@angular/core';

describe('GridPaginationComponent', () => {
  let component: GridPaginationComponent;
  let fixture: ComponentFixture<GridPaginationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GridPaginationComponent],
      imports: [],
      providers: [],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(GridPaginationComponent);
    component = fixture.componentInstance;

    component.paginationChangeEvent = new EventEmitter<any>();

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set the default totalPages and the default totalItems to 0', () => {
    expect(component.totalPages).toBe(0);
    expect(component.totalItems).toBe(0);
  });
  it('should have the correct allowedPageSizes', () => {
    expect(component.allowedPageSizes).toEqual([
      { label: '25', value: '25' },
      { label: '50', value: '50' },
      { label: '100', value: '100' },
    ]);
  });

  it('should update currentPage and emit paginationChangeEvent on onPageChange', () => {
    const event = { detail: { newPage: 2 } };
    const paginationChangeEventSpy = jest.spyOn(component.paginationChangeEvent, 'emit');

    component.onPageChange(event);

    expect(component.currentPage).toBe(2);
    expect(paginationChangeEventSpy).toHaveBeenCalledWith({
      currentPage: 2,
      currentPageSize: component.currentPageSize,
    });
  });

  it('should update currentPageSize and emit paginationChangeEvent on onInputChange', () => {
    const event = { target: { value: 100 } };
    const paginationChangeEventSpy = jest.spyOn(component.paginationChangeEvent, 'emit');

    component.onInputChange(event);

    expect(component.currentPageSize).toBe(100);
    expect(paginationChangeEventSpy).toHaveBeenCalledWith({ currentPage: component.currentPage, currentPageSize: 100 });
  });

  it('should return correct pagination info on updatePaginationInfo', () => {
    component.totalItems = 120;
    component.totalPages = 5;
    component.currentPage = 2;
    component.currentPageSize = 25;

    const paginationInfo = component.updatePaginationInfo();

    expect(paginationInfo).toBe('26-50/ 120');
  });

  it('should return `0/ 0` if totalItems and totalPages are 0 on updatePaginationInfo', () => {
    component.totalItems = 0;
    component.totalPages = 0;

    const paginationInfo = component.updatePaginationInfo();

    expect(paginationInfo).toBe('0/ 0');
  });
});
