import { SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { MEPGridComponent, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective, TranslocoTestingModule } from '@jsverse/transloco';
import { CellHoverChangedEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
import { MockModule } from 'ng-mocks';
import { VersionDrawingsLinkedGridConfig } from './configuration/version-drawings-linked-grid.config';
import { VersionDrawingsLinkedGridComponent } from './version-drawings-linked-grid.component';

describe('VersionDrawingsLinkedGridComponent', () => {
  let component: VersionDrawingsLinkedGridComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkedGridComponent>;
  let linkedDrawings: LinkedDrawingItem[];

  beforeEach(async () => {
    linkedDrawings = [
      {
        currentDrawing: { id: '1', name: 'drawing1' },
        newDrawing: { id: '2', name: 'drawing2' },
        showUnlinkButton: false,
      } as LinkedDrawingItem,
      {
        currentDrawing: { id: '3', name: 'drawing3' },
        newDrawing: { id: '4', name: 'drawing4' },
        showUnlinkButton: false,
      } as LinkedDrawingItem,
    ];

    const gridConfigMock = {
      getGridOptions() {
        return {
          editing: {},
          scrolling: {},
          selection: {},
          columns: [{}],
          toolbarOptions: { visible: false, items: [] },
          filterRow: { visible: true },
        };
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        VersionDrawingsLinkedGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: VersionDrawingsLinkedGridConfig,
          useFactory: () => gridConfigMock,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(VersionDrawingsLinkedGridComponent, {
        set: {
          imports: [MockModule(SharedUserInterfaceMepGridModule), TranslocoDirective],
          providers: [
            {
              provide: VersionDrawingsLinkedGridConfig,
              useFactory: () => gridConfigMock,
            },
          ],
        },
      })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should assign the grid datasource', () => {
    createComponent();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    expect(mepGrid.gridOptions.selectedRowKeys).toEqual([]);
  });

  describe('Grid Configuration', () => {
    let fixture: ComponentFixture<VersionDrawingsLinkedGridComponent>;
    let component: VersionDrawingsLinkedGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should set currentDrawing.id as grid keyExpr', () => {
      expect(mepGrid.gridOptions.keyExpr).toEqual('currentDrawing.id');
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
  });

  describe('ngOnChanges', () => {
    let fixture: ComponentFixture<VersionDrawingsLinkedGridComponent>;
    let component: VersionDrawingsLinkedGridComponent;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(VersionDrawingsLinkedGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should show drawings', () => {
      component.linkedDrawings = [{} as LinkedDrawingItem];
      component.ngOnChanges({ linkedDrawings: { previousValue: [], currentValue: component.linkedDrawings } } as any);

      expect(mepGrid.gridOptions.dataSource).toEqual([{} as LinkedDrawingItem]);
    });
  });

  describe('apply ngOnChanges', () => {
    it('should apply the changes', () => {
      let changes: SimpleChanges = {};
      changes.linkedDrawings = new SimpleChange(undefined, linkedDrawings, false);
      changes.allowUnlinking = new SimpleChange(undefined, true, false);
      createComponent();
      component.linkedDrawings = linkedDrawings;
      component.focusedRow = linkedDrawings[0];
      component.hoveredRow = linkedDrawings[1];
      component.ngOnChanges(changes);

      expect(component.gridOptions.dataSource).toEqual(linkedDrawings);
    });
  });

  describe('onCellHoverChanged', () => {
    it('should leave', () => {
      let event = { eventType: 'mouseout' } as CellHoverChangedEvent;

      createComponent();
      component.linkedDrawings = linkedDrawings;
      component.hoveredRow = linkedDrawings[1];
      component.onCellHoverChanged(event);

      expect(component.hoveredRow).toBeUndefined();
    });

    it('should enter', () => {
      let event = { eventType: 'mouseover', data: linkedDrawings[1] } as CellHoverChangedEvent;

      createComponent();
      component.allowUnlinking = false;
      component.linkedDrawings = linkedDrawings;
      component.hoveredRow = undefined;
      component.onCellHoverChanged(event);

      expect(component.hoveredRow).toBe(linkedDrawings[1]);
      expect(component.hoveredRow.showUnlinkButton).toBeFalsy();

      component.allowUnlinking = true;
      component.onCellHoverChanged(event);

      expect(component.hoveredRow).toBe(linkedDrawings[1]);
      expect(component.hoveredRow.showUnlinkButton).toBe(true);
    });
  });

  describe('focus', () => {
    it('should onSelectionChanged', () => {
      let event = { selectedRowsData: [linkedDrawings[1]] } as SelectionChangedEvent;

      createComponent();
      jest.spyOn(component, 'updateFocusRow');
      component.onSelectionChanged(event);

      expect(component.updateFocusRow).toHaveBeenCalled();
    });

    it('should updateFocusRow', () => {
      createComponent();
      component.allowUnlinking = false;
      component.focusedRow = linkedDrawings[0];
      component.updateFocusRow(undefined);

      expect(component.focusedRow).toBe(linkedDrawings[0]);

      component.focusedRow.showUnlinkButton = true;
      component.updateFocusRow(linkedDrawings[1]);

      expect(component.focusedRow).toBe(linkedDrawings[1]);
      expect(component.focusedRow.showUnlinkButton).toBe(false);

      component.allowUnlinking = true;
      component.updateFocusRow(linkedDrawings[0]);
      expect(component.focusedRow).toBe(linkedDrawings[0]);
      expect(component.focusedRow.showUnlinkButton).toBe(true);
    });
  });

  describe('onUnlinkDrawingsClicked', () => {
    it('should onUnlinkDrawingsClicked', () => {
      createComponent();
      jest.spyOn(component.unlinkDrawingsClicked, 'emit');
      component.onUnlinkDrawingsClicked(linkedDrawings[0]);

      expect(component.unlinkDrawingsClicked.emit).toHaveBeenCalled();
    });
  });

  describe('onRowPrepared', () => {
    it('should set data-auto-linked attribute on the row element when isAutoLinked is true', () => {
      createComponent();
      const rowElement = document.createElement('tr');
      const event = { rowType: 'data', data: { isAutoLinked: true } as LinkedDrawingItem, rowElement };

      component.gridOptions.onRowPrepared(event as any);

      expect(rowElement.getAttribute('data-auto-linked')).toBe('true');
    });

    it('should not set data-auto-linked attribute when isAutoLinked is false', () => {
      createComponent();
      const rowElement = document.createElement('tr');
      const event = { rowType: 'data', data: { isAutoLinked: false } as LinkedDrawingItem, rowElement };

      component.gridOptions.onRowPrepared(event as any);

      expect(rowElement.getAttribute('data-auto-linked')).toBeNull();
    });

    it('should not set data-auto-linked attribute for non-data rows', () => {
      createComponent();
      const rowElement = document.createElement('tr');
      const event = { rowType: 'header', data: { isAutoLinked: true } as LinkedDrawingItem, rowElement };

      component.gridOptions.onRowPrepared(event as any);

      expect(rowElement.getAttribute('data-auto-linked')).toBeNull();
    });
  });
});
