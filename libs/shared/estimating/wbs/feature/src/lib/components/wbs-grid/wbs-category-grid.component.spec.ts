import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, Component, provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsCategoryGridComponent } from './wbs-category-grid.component';

describe('WbsCategoryGridComponent', () => {
  let component: WbsCategoryGridComponent;
  let fixture: ComponentFixture<WbsCategoryGridComponent>;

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
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    TestBed.overrideComponent(WbsCategoryGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(WbsCategoryGridComponent);
    component = fixture.componentInstance;
    component.gridOptions = <any>{
      scrolling: {},
    };
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('ngOnInit should set the grid options', () => {
    initComponent();

    expect(component.gridOptions.onRowClick).toBeDefined();
    expect(component.gridOptions.scrolling.showScrollbar).toBe('onHover');
  });

  describe('onRowClick', () => {
    [null, undefined].forEach((testCase) => {
      it('should not emit rowClickEvent if the event is undefined', () => {
        initComponent();
        const rowClickEventStub = jest.spyOn(component.rowClickEvent, 'emit');

        const mepGrid = fixture.debugElement.query(By.directive(MepGridComponentStub))
          .componentInstance as MepGridComponentStub;
        mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

        mepGrid.gridOptions.onRowClick(testCase);

        expect(rowClickEventStub).not.toHaveBeenCalled();
      });
    });

    [null, undefined].forEach((testCase) => {
      it('should not emit rowClickEvent if the event data is undefined', () => {
        initComponent();

        const rowClickEventStub = jest.spyOn(component.rowClickEvent, 'emit');

        const mepGrid = fixture.debugElement.query(By.directive(MepGridComponentStub))
          .componentInstance as MepGridComponentStub;
        mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

        mepGrid.gridOptions.onRowClick(<any>{ data: testCase });

        expect(rowClickEventStub).not.toHaveBeenCalled();
      });
    });

    it('should emit the rowClickEvent on onRowClick event for grid when the event is defined', () => {
      initComponent();
      const rowClickEventStub = jest.spyOn(component.rowClickEvent, 'emit');

      const mepGrid = fixture.debugElement.query(By.directive(MepGridComponentStub))
        .componentInstance as MepGridComponentStub;
      mepGrid.gridOptions.onRowClick = (event) => component.onRowClick(event);

      const eventData = <any>{ id: '1', name: 'wbs1' };
      mepGrid.gridOptions.onRowClick(<any>{ data: eventData });

      expect(rowClickEventStub).toHaveBeenCalledWith(eventData);
    });
  });
});
