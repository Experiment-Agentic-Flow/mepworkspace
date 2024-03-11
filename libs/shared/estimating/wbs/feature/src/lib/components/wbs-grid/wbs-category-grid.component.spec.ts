import { TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsCategoryGridComponent } from './wbs-category-grid.component';

describe('WbsCategoryGridComponent', () => {
  @Component({
    selector: 'mep-grid',
    standalone: true,
  })
  class MepGridComponentStub {
    gridOptions = {
      columns: [{ dataField: 'id' }, { dataField: 'name' }],
      toolbarOptions: {} as any,
    } as MEPGridOptions;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsCategoryGridComponent],
      declarations: [],
    }).compileComponents();
    TestBed.overrideComponent(WbsCategoryGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WbsCategoryGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{};

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('ngOnInit should set the grid options', () => {
    const fixture = TestBed.createComponent(WbsCategoryGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{};

    fixture.detectChanges();

    expect(component.gridOptions.onRowDblClick).toBeDefined();
  });

  describe('onRowDblClick', () => {
    [null, undefined].forEach((testCase) => {
      it('should not emit rowDblClickEvent if the event is undefined', () => {
        const fixture = TestBed.createComponent(WbsCategoryGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{};

        const rowDblClickEventStub = jest.spyOn(component.rowDblClickEvent, 'emit');

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MepGridComponentStub))
          .componentInstance as MepGridComponentStub;
        mepGrid.gridOptions.onRowDblClick = (event) => component.onRowDblClick(event);

        mepGrid.gridOptions.onRowDblClick(testCase);

        expect(rowDblClickEventStub).not.toHaveBeenCalled();
      });
    });

    [null, undefined].forEach((testCase) => {
      it('should not emit rowDblClickEvent if the event data is undefined', () => {
        const fixture = TestBed.createComponent(WbsCategoryGridComponent);
        const component = fixture.componentInstance;
        component.gridOptions = <any>{};

        const rowDblClickEventStub = jest.spyOn(component.rowDblClickEvent, 'emit');

        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MepGridComponentStub))
          .componentInstance as MepGridComponentStub;
        mepGrid.gridOptions.onRowDblClick = (event) => component.onRowDblClick(event);

        mepGrid.gridOptions.onRowDblClick(<any>{ data: testCase });

        expect(rowDblClickEventStub).not.toHaveBeenCalled();
      });
    });

    it('should emit the rowDblClickEvent on onRowDblClick event for grid when the event is defined', () => {
      const fixture = TestBed.createComponent(WbsCategoryGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = <any>{};
      const rowDblClickEventStub = jest.spyOn(component.rowDblClickEvent, 'emit');

      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MepGridComponentStub))
        .componentInstance as MepGridComponentStub;
      mepGrid.gridOptions.onRowDblClick = (event) => component.onRowDblClick(event);

      const eventData = <any>{ id: '1', name: 'wbs1' };
      mepGrid.gridOptions.onRowDblClick(<any>{ data: eventData });

      expect(rowDblClickEventStub).toHaveBeenCalledWith(eventData);
    });
  });
});
