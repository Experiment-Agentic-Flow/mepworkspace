import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModelGridComponent } from './model-grid.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockService } from 'ng-mocks';
import { ModelGridConfig } from './configuration/model-grid.config';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';

describe('ModelGridComponent', () => {
  let component: ModelGridComponent;
  let fixture: ComponentFixture<ModelGridComponent>;
  let modelsFacade: ModelsFacade;
  function createComponent() {
    fixture = TestBed.createComponent(ModelGridComponent);
    component = fixture.componentInstance;
    component.mepGrid = <any>{
      dxGrid: {
        instance: {
          deselectAll() {},
          selectAll() {},
          option() {},
          columnOption() {},
        },
      },
    };

    fixture.detectChanges();
    return component;
  }
  const partialExpectedGridOptions = {
    keyExpr: 'id',
    sorting: {
      mode: 'multiple',
    },
    editing: {
      mode: 'cell',
    },
  };
  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade, {
      allModels$: of([
        {
          id: 'id2',
          name: '3DModel2',
          thumbnailPath:
            'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png',
          status: 2,
          createdDate: '21/06/23',
          estimateId: "estimateId",
        },
      ]),
      modelsLoaded$: of(true),
    });
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ModelGridComponent, MockComponent(MEPGridComponent)],
      providers: [{ provide: ModelsFacade, useFactory: () => modelsFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('gridOptions.selection.selectionValueChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onHeaderCheckboxSelectionValueChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      mepGrid.gridOptions.selection.selectionValueChanged({ value: false });
      expect(component.onHeaderCheckboxSelectionValueChanged).toHaveBeenCalledWith({ value: false });
    });
    it('gridOptions.onSelectionChanged() method should call its handler', () => {
      createComponent();
      spyOn(component, 'onRowSelectionChanged');
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();

      const mockEventData = <any>{ selectedRowKeys: [], component: { totalCount() {} } };
      mepGrid.gridOptions.onSelectionChanged(mockEventData);
      expect(component.onRowSelectionChanged).toHaveBeenCalledWith(mockEventData);
    });
  });

  describe('onHeaderCheckboxSelectionValueChanged', () => {
    it("should call grid's selectAll when checkbox is checked", () => {
      createComponent();
      const mockEventData = <any>{ value: true };

      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          selectAll: jasmine.createSpy('selectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.selectAll).toHaveBeenCalled();
    });

    it("should call grid's deselectAll when checkbox is unchecked", () => {
      createComponent();
      const mockEventData = <any>{ value: false };
      component.mepGrid.dxGrid = <any>{
        instance: <any>{
          deselectAll: jasmine.createSpy('deselectAll'),
          repaint: jasmine.createSpy('repaint'),
        },
      };

      component.onHeaderCheckboxSelectionValueChanged(mockEventData);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });
  describe('onRowSelectionChanged', () => {
    it('should check the header checkbox if all rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: ['1'], component: { totalCount: () => 1 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(true);
    });

    it('should uncheck the header checkbox if all rows are unselected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [], component: { totalCount: () => 999 }, selectedRowsData: [] };

      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(false);
    });

    it('should set the header checkbox in a mixed mode if some rows are selected', () => {
      createComponent();
      const mockEvent = { selectedRowKeys: [1, 2], component: { totalCount: () => 5 }, selectedRowsData: [] };
      component.onRowSelectionChanged(mockEvent);
      fixture.detectChanges();
      expect(component.selectAll).toBe(undefined);
    });
  });

});
