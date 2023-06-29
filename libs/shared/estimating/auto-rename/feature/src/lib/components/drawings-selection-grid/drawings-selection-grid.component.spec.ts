import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';

import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

import { DrawingsSelectionGridComponent } from './drawings-selection-grid.component';
import { DrawingsSelectionGridConfig } from './configuration/drawings-selection-grid.config';
import { By } from '@angular/platform-browser';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

describe('DrawingsSelectionGridComponent', () => {
  beforeEach(waitForAsync(() => {
    const gridConfigMock = {
      getGridOptions() {
        return {
          editing: {},
          scrolling: {},
          selection: {},
          columns: [{}],
        };
      },
    };

    TestBed.configureTestingModule({
      declarations: [DrawingsSelectionGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: DrawingsSelectionGridConfig,
          useFactory: () => gridConfigMock,
        },
      ],
    })
      .overrideComponent(DrawingsSelectionGridComponent, {
        set: {
          providers: [
            {
              provide: DrawingsSelectionGridConfig,
              useFactory: () => gridConfigMock,
            },
          ],
        },
      })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    let fixture: ComponentFixture<DrawingsSelectionGridComponent>;
    let component: DrawingsSelectionGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(DrawingsSelectionGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should set grid height to 100%', () => {
      expect(mepGrid.gridOptions.height).toEqual('100%');
    });

    it('should set id as grid keyExpr', () => {
      expect(mepGrid.gridOptions.keyExpr).toEqual('id');
    });

    it('should not show column lines', () => {
      expect(mepGrid.gridOptions.showColumnLines).toBeFalsy();
    });

    it('should not allow cell updating', () => {
      expect(mepGrid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should show scroll when hover the grid', () => {
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should enable multiple selection', () => {
      expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
    });

    it('should show select all checkbox', () => {
      expect(mepGrid.gridOptions.selection.selectAll).toBeTruthy();
    });

    it('should select all pages row when click the select all checkbox', () => {
      expect(mepGrid.gridOptions.selection.selectAllMode).toEqual('allPages');
    });

    it('should always show checkbox for multi selection', () => {
      expect(mepGrid.gridOptions.selection.showCheckBoxesMode).toEqual('always');
    });

    it('should emit an event when grid selection changed', () => {
      spyOn(component.drawingImagesSelected, 'emit');

      mepGrid.gridOptions.onSelectionChanged({ selectedRowsData: [{} as DrawingImage] } as any);

      expect(component.drawingImagesSelected.emit).toHaveBeenCalledWith([{} as DrawingImage]);
    });
  });

  describe('ngOnChanges', () => {
    let fixture: ComponentFixture<DrawingsSelectionGridComponent>;
    let component: DrawingsSelectionGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(DrawingsSelectionGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should show drawings for auto rename', () => {
      component.drawingImages = [{} as DrawingImage];
      component.ngOnChanges({ drawingImages: { previousValue: [], currentValue: component.drawingImages } } as any);

      expect(mepGrid.gridOptions.dataSource).toEqual([{} as DrawingImage]);
    });

    it('should show checkbox as selected when drawings are selected', () => {
      component.mepGrid.dxGrid = {
        instance: {
          selectRows() {},
        },
      } as any;
      spyOn(component.mepGrid.dxGrid.instance, 'selectRows');
      component.selectedDrawingImages = [{ id: 'id-1' } as DrawingImage];

      component.ngOnChanges({
        selectedDrawingImages: { previousValue: [], currentValue: component.selectedDrawingImages },
      } as any);

      expect(component.mepGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['id-1'], true);
    });

    it('should clear checkbox selection when no drawings are selected', () => {
      component.mepGrid.dxGrid = {
        instance: {
          clearSelection() {},
        },
      } as any;
      spyOn(component.mepGrid.dxGrid.instance, 'clearSelection');
      component.selectedDrawingImages = [];

      component.ngOnChanges({
        selectedDrawingImages: {
          previousValue: [{ id: 'id-1' } as DrawingImage],
          currentValue: component.selectedDrawingImages,
        },
      } as any);

      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
    });
  });
});
