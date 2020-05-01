import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
import { TestGridComponent, BaseGridWrapper } from './test-grid.component';

describe('TestGridComponent', () => {
  let component: TestGridComponent;
  let fixture: ComponentFixture<TestGridComponent>;
  let wrapper: BaseGridWrapper;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate, TestGridComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    wrapper = new BaseGridWrapper();
    fixture = TestBed.createComponent(TestGridComponent);
    component = fixture.componentInstance;
    component.wrapper = wrapper;
    fixture.detectChanges();
  });

  it('should create w/o rows and columns', () => {
    expect(component).toBeDefined();
    expect(component.flexGrid).toBeDefined();
    expect(component.flexGrid.columns.length).toBe(0);
    expect(component.flexGrid.rows.length).toBe(0);
  });
});

describe('TestGridComponent.rowCol', () => {
  let component: TestGridComponent;
  let fixture: ComponentFixture<TestGridComponent>;
  let wrapper: BaseGridWrapper;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate, TestGridComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    wrapper = new BaseGridWrapper();
    wrapper.columns = [
      { header: 'ID', binding: 'id' },
      { header: 'Name', binding: 'name' },
      { header: 'Code', binding: 'code' }
    ];
    wrapper.data = [
      { id: 1, name: 'Name1', code: 'Code1'},
      { id: 2, name: 'Name2', code: 'Code2'}
    ];

    fixture = TestBed.createComponent(TestGridComponent);
    component = fixture.componentInstance;
    component.wrapper = wrapper;
    fixture.detectChanges();
  });
  
  it('should create with rows and columns', () => {
    expect(component.flexGrid.columns.length).toBe(3);
    expect(component.flexGrid.rows.length).toBe(2);
  });
});