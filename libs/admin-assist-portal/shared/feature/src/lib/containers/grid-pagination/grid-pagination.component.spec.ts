import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GridPaginationComponent  } from '../grid-pagination/grid-pagination.component';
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

    component.pageChangeEvent = new EventEmitter<any>();
    component.pageSizeChangeEvent = new EventEmitter<any>();
    
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set the default totalPages and the default totalItems to 0', () => {
    expect(component.totalPages).toBe(0);
    expect(component.totalItems).toBe(0);
  });

  it('should set the default currentPage to 1 and the default currentPageSize to 25', () => {
    expect(component.currentPage).toBe(1);
    expect(component.currentPageSize).toBe(25);
  });

  it('should have the correct allowedPageSizes', () => {
    expect(component.allowedPageSizes).toEqual([
      { label: '25', value: 25 },
      { label: '50', value: 50 },
      { label: '100', value: 100 }
    ]);
  });

  it('should update currentPage and emit pageChangeEvent on onPageChange', () => {
    const event = { detail: { newPage: 2 } };
    const pageChangeEventSpy = jest.spyOn(component.pageChangeEvent, 'emit');

    component.onPageChange(event);

    expect(component.currentPage).toBe(2);
    expect(pageChangeEventSpy).toHaveBeenCalledWith(2);
  });

  it('should update currentPageSize and emit pageSizeChangeEvent on onInputChange', () => {
    const event = { target: { value: 100 } };
    const pageSizeChangeEventSpy = jest.spyOn(component.pageSizeChangeEvent, 'emit');

    component.onInputChange(event);

    expect(component.currentPageSize).toBe(100);
    expect(pageSizeChangeEventSpy).toHaveBeenCalledWith(100);
  });

  it('should return correct pagination info on updatePaginationInfo', () => {
    component.totalItems = 120;
    component.currentPage = 2;
    component.currentPageSize = 25;

    const paginationInfo = component.updatePaginationInfo();

    expect(paginationInfo).toBe('26-50/ 120');
  });
});