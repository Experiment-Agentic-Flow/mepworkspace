import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MockComponent } from 'ng-mocks';

import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

import { By } from '@angular/platform-browser';
import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';
import { DrawingsSelectionGridConfig } from './configuration/drawings-selection-grid.config';
import { DrawingsSelectionGridComponent } from './drawings-selection-grid.component';

describe('DrawingsSelectionGridComponent', () => {
  beforeEach(async () => {
    jest.clearAllMocks();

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

    await TestBed.configureTestingModule({
      declarations: [DrawingsSelectionGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: DrawingsSelectionGridConfig,
          useFactory: () => gridConfigMock,
        },
        provideZoneChangeDetection(),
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
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should assign the grid datasource', () => {
    const fixture = TestBed.createComponent(DrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    component.selectedDrawingImageKeys = ['1'];
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    expect(mepGrid.gridOptions.selectedRowKeys).toEqual(['1']);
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
      jest.spyOn(component.drawingImagesSelected, 'emit');

      mepGrid.gridOptions.onSelectionChanged({ selectedRowKeys: ['id-1'] } as any);

      expect(component.drawingImagesSelected.emit).toHaveBeenCalledWith(['id-1']);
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
  });
});
