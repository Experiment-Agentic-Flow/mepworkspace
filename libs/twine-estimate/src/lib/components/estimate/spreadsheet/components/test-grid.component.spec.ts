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
    expect(component.wrapper.grid).toBeDefined();
  });

  it("handles columns", () => {
    component.wrapper.columns = [createColumn('id', 'ID'), createColumn('name', 'Name'), createColumn('code', 'Code')];
    fixture.detectChanges();
    expect(component.flexGrid.columns.length).toBe(3);

    // Replace 1 column
    component.wrapper.columns = [component.wrapper.columns.splice(2, 1), createColumn('desc', 'Description')];
    expect(component.flexGrid.columns.length).toBe(3);
  });

  it('handles rows', () => {
    component.wrapper.columns = [ createColumn('id', 'ID'), createColumn('name', 'Name'), createColumn('code', 'Code') ];
    component.wrapper.data = [createRow(1, 'Name1', 'Code1'), createRow(2, 'Name2', 'Code2')];
    fixture.detectChanges();
    expect(component.flexGrid.rows.length).toBe(2);

    // Add 1 row
    component.wrapper.data = [...component.wrapper.data, { id: 3, name: 'Name3', code: 'Code3'}];
    fixture.detectChanges();
    expect(component.flexGrid.rows.length).toBe(3);

    // Remove 2
    component.wrapper.data = [component.wrapper.data.splice(0, 2)];
    fixture.detectChanges();
    expect(component.flexGrid.rows.length).toBe(1);

    // Last one is editable
    expect(component.flexGrid.rows[0].isReadOnly).toBeFalsy();
  });

  it("updates rows w/o using itemsSource", () => {
    // 2 real and 8 dummies
    const reals = [createRow(3, 'Name3', 'Code3'), createRow(4, 'Name4', 'Code4')];
    component.wrapper.updateRows(reals);
    fixture.detectChanges();
    
    expect(component.flexGrid.rows.length).toBe(10);
    for (let i = 0; i < reals.length; i++) {
      expect(component.flexGrid.rows[i].isReadOnly).toBeFalsy();
    }
    for (let i = reals.length; i < component.wrapper.numberOfDummyRows; i++) {
      expect(component.flexGrid.rows[i].isReadOnly).toBeTruthy();
    }

    // TODO: Add a few more, exceeding numberOfDummyRows or not

    // TODO: Add back 1 dummy after deleting 1 real
    component.wrapper.removeRowsByIndexes([1]);
    fixture.detectChanges();
    expect(component.flexGrid.rows.length).toBe(9);
  });

  function createColumn(binding: string, header: string): any {
    return {binding: binding, header: header};
  }

  function createRow(id: number, name: string, code: string): any {
    return { id: id, name: name, code: code}
  }
});