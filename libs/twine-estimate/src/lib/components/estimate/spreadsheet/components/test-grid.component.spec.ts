import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { TestGridComponent, BaseGridWrapper } from './test-grid.component';

describe('TestGridComponent', () => {
  let component: TestGridComponent;
  let fixture: ComponentFixture<TestGridComponent>;
  let wrapper: BaseGridWrapper;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [WjGridModule],
      declarations: [TestGridComponent]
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

    console.log("TG.beforeEach")
    fixture = TestBed.createComponent(TestGridComponent);
    component = fixture.componentInstance;
    component.wrapper = wrapper;
    fixture.detectChanges();
  });

  it('should create', () => {
    component.flexGrid.refresh(true);
    console.log("XXX", component.flexGrid.columns.length, component.flexGrid.rows.length)
    expect(component).toBeDefined();
    expect(component.flexGrid).toBeDefined();
    //expect(component.flexGrid.columns.length).toBe(0);
    //expect(component.flexGrid.rows.length).toBe(0);
  });
  
  it('getItemAndField', () => {
    component.flexGrid.refresh(true);
    console.log("YYY", component.flexGrid.columns.length, component.flexGrid.rows.length)
    expect(component.flexGrid.columns.length).toBe(3);
    //expect(component.flexGrid.rows.length).toBe(2);
  });
});