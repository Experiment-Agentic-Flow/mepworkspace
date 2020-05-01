import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { TestGridComponent } from './test-grid.component';

describe('TestGridComponent', () => {
  let component: TestGridComponent;
  let fixture: ComponentFixture<TestGridComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [WjGridModule],
      declarations: [TestGridComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
    expect(component.flexGrid).toBeDefined();
    expect(component.flexGrid.columns.length).toBe(0);
    expect(component.flexGrid.rows.length).toBe(0);
  });

  describe('FlexGridExtensions', () => {
    beforeEach(() => {
      component.columns = [
        { header: 'ID', binding: 'id' },
        { header: 'Name', binding: 'name' },
        { header: 'Code', binding: 'code' }
      ];
      component.data = [
        { id: 1, name: 'Name1', code: 'Code1'},
        { id: 2, name: 'Name2', code: 'Code2'}
      ];

      fixture.detectChanges();
    });

    it('getItemAndField', () => {
      expect(component.flexGrid.columns.length).toBe(3);
      expect(component.flexGrid.rows.length).toBe(2);
    });
  });
});