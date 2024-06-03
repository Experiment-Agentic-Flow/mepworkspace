import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

import { By } from '@angular/platform-browser';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { VersionDrawingsSelectionGridConfig } from './configuration/version-drawings-selection-grid.config';
import { VersionDrawingsSelectionGridComponent } from './version-drawings-selection-grid.component';

describe('VersionDrawingsSelectionGridComponent', () => {
  beforeEach(async () => {
    const gridConfigMock = {
      getGridOptions() {
        return {
          editing: {},
          scrolling: {},
          selection: {},
          columns: [{}],
          toolbarOptions: { visible: true, items: []},
          filterRow: { visible: true },
        };
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],      
      declarations: [VersionDrawingsSelectionGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: VersionDrawingsSelectionGridConfig,
          useFactory: () => gridConfigMock,
        },
      ],
    })
      .overrideComponent(VersionDrawingsSelectionGridComponent, {
        set: {
          providers: [
            {
              provide: VersionDrawingsSelectionGridConfig,
              useFactory: () => gridConfigMock,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should assign the grid datasource', () => {
    const fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    expect(mepGrid.gridOptions.selectedRowKeys).toEqual([]);
  });

  describe('Grid Configuration', () => {
    let fixture: ComponentFixture<VersionDrawingsSelectionGridComponent>;
    let component: VersionDrawingsSelectionGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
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

    it('should enable single selection', () => {
      expect(mepGrid.gridOptions.selection.mode).toEqual('single');
    });

    it('should emit an event when grid selection changed', () => {
      spyOn(component.drawingSelected, 'emit');

      mepGrid.gridOptions.onSelectionChanged({ selectedRowKeys: ['id-1'] } as any);

      expect(component.drawingSelected.emit).toHaveBeenCalledWith('id-1');
    });
  });

  describe('ngOnChanges', () => {
    let fixture: ComponentFixture<VersionDrawingsSelectionGridComponent>;
    let component: VersionDrawingsSelectionGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsSelectionGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should show drawings', () => {
      component.drawings = [{} as Drawing];
      component.ngOnChanges({ drawings: { previousValue: [], currentValue: component.drawings } } as any);

      expect(mepGrid.gridOptions.dataSource).toEqual([{} as Drawing]);
    });
  });
});
