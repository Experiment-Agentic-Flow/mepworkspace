import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective } from 'ng-mocks';
import { TakeoffSelectedReplacementItemGridConfig } from './configuration/takeoff-selected-replacement-item-grid.config';
import { TakeoffSelectedReplacementItemGridComponent } from './takeoff-selected-replacement-item-grid.component';

describe('TakeoffSelectedReplacementItemGridComponent', () => {
  let component: TakeoffSelectedReplacementItemGridComponent;
  let fixture: ComponentFixture<TakeoffSelectedReplacementItemGridComponent>;

  beforeEach(() => {
    const getMockGridOptions = () => {
      return {
        editing: {
          mode: undefined,
          allowUpdating: false,
        },
        columns: [
          {
            dataField: 'catalogNumber',
          },
          {
            dataField: 'itemDescription',
          },
        ],
      };
    };

    const gridConfigStub = {
      options: getMockGridOptions(),
    };

    TestBed.configureTestingModule({
      declarations: [
        TakeoffSelectedReplacementItemGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [{ provide: TakeoffSelectedReplacementItemGridConfig, useFactory: () => gridConfigStub }],
    })
      .overrideComponent(TakeoffSelectedReplacementItemGridComponent, {
        set: { providers: [{ provide: TakeoffSelectedReplacementItemGridConfig, useValue: gridConfigStub }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions).toBeDefined();
      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    });
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('updateDataSource() should set gridOptions.dataSource and store with the defined selectedReplacementItem input', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    const selectedReplacementItem = <any>{ id: '1' };
    component.selectedReplacementItem = selectedReplacementItem;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.dataSource.store()).toBeDefined();
  });

  it('updateDataSource() should set gridOptions.dataSource and store when selectedReplacementItem input is undefined ', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    component.selectedReplacementItem = undefined;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.dataSource.store()).toBeDefined();
  });
});
