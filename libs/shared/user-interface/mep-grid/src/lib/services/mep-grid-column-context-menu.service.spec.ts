import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { MepGridColumnContextMenuService } from './mep-grid-column-context-menu.service';

describe('MepGridColumnContextMenuService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        MepGridColumnContextMenuService,
        { provide: TranslocoService, useValue: { translate: jest.fn((key: string) => key) } },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(MepGridColumnContextMenuService);

    expect(subject).toBeTruthy();
  });

  describe('fitColumn', () => {
    it('should set the column width to auto', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = { columnOption: jest.fn(), updateDimensions: jest.fn() };

      subject.fitColumn(component, 'myField');

      expect(component.columnOption).toHaveBeenCalledWith('myField', 'width', 'auto');
    });

    it('should update grid dimensions after fitting', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = { columnOption: jest.fn(), updateDimensions: jest.fn() };

      subject.fitColumn(component, 'myField');

      expect(component.updateDimensions).toHaveBeenCalled();
    });
  });

  describe('fitAllColumns', () => {
    const createComponentWithColumns = (columns: any[]) => ({
      columnOption: jest.fn(),
      updateDimensions: jest.fn(),
      getVisibleColumns: jest.fn().mockReturnValue(columns),
    });

    it('should set width to auto for each non-selection column that has a dataField', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = createComponentWithColumns([{ dataField: 'field1' }, { dataField: 'field2' }]);

      subject.fitAllColumns(component);

      expect(component.columnOption).toHaveBeenCalledWith('field1', 'width', 'auto');
      expect(component.columnOption).toHaveBeenCalledWith('field2', 'width', 'auto');
    });

    it('should use the column name when dataField is absent', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = createComponentWithColumns([{ name: 'namedColumn' }]);

      subject.fitAllColumns(component);

      expect(component.columnOption).toHaveBeenCalledWith('namedColumn', 'width', 'auto');
    });

    it('should skip selection-type columns', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = createComponentWithColumns([{ type: 'selection' }, { dataField: 'field1' }]);

      subject.fitAllColumns(component);

      expect(component.columnOption).toHaveBeenCalledTimes(1);
      expect(component.columnOption).toHaveBeenCalledWith('field1', 'width', 'auto');
    });

    it('should skip columns that have neither dataField nor name', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = createComponentWithColumns([{ type: 'buttons' }, { dataField: 'validField' }]);

      subject.fitAllColumns(component);

      expect(component.columnOption).toHaveBeenCalledTimes(1);
    });

    it('should update grid dimensions after fitting all columns', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const component = createComponentWithColumns([{ dataField: 'field1' }]);

      subject.fitAllColumns(component);

      expect(component.updateDimensions).toHaveBeenCalled();
    });
  });

  describe('addMenuItems', () => {
    const createEvent = (overrides: Partial<any> = {}): any => ({
      target: 'header',
      column: { dataField: 'myField' },
      items: [],
      component: {
        columnOption: jest.fn(),
        updateDimensions: jest.fn(),
        getVisibleColumns: jest.fn().mockReturnValue([]),
        clearSorting: jest.fn(),
      },
      ...overrides,
    });

    describe('early-return guards', () => {
      it('should not modify items when target is not header', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent({ target: 'content' });

        subject.addMenuItems(event, false);

        expect(event.items).toEqual([]);
      });

      it('should not modify items when column is absent', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent({ column: null });

        subject.addMenuItems(event, false);

        expect(event.items).toEqual([]);
      });

      it('should not modify items when column type is selection', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent({ column: { type: 'selection', dataField: undefined, name: undefined } });

        subject.addMenuItems(event, false);

        expect(event.items).toEqual([]);
      });

      it('should not modify items when column type is selection (with sort items)', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent({ column: { type: 'selection', dataField: undefined, name: undefined } });

        subject.addMenuItems(event, true);

        expect(event.items).toEqual([]);
      });
    });

    describe('without sort menu items', () => {
      it('should add two items: fit content and fit all columns', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent();

        subject.addMenuItems(event, false);

        expect(event.items).toHaveLength(2);
      });

      it('fit content item should call fitColumn with the column dataField', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent();
        jest.spyOn(subject, 'fitColumn');

        subject.addMenuItems(event, false);
        event.items[0].onItemClick();

        expect(subject.fitColumn).toHaveBeenCalledWith(event.component, 'myField');
      });

      it('fit content item should use column name when dataField is absent', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent({ column: { name: 'namedCol' } });
        jest.spyOn(subject, 'fitColumn');

        subject.addMenuItems(event, false);
        event.items[0].onItemClick();

        expect(subject.fitColumn).toHaveBeenCalledWith(event.component, 'namedCol');
      });

      it('fit all columns item should call fitAllColumns', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent();
        jest.spyOn(subject, 'fitAllColumns');

        subject.addMenuItems(event, false);
        event.items[1].onItemClick();

        expect(subject.fitAllColumns).toHaveBeenCalledWith(event.component);
      });

      it('should translate the menu item texts', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const transloco = TestBed.inject(TranslocoService);
        const event = createEvent();

        subject.addMenuItems(event, false);

        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.fitContent');
        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.fitContentAllColumns');
      });
    });

    describe('with sort menu items', () => {
      it('should add five items: sort ascending, descending, clear sorting, fit content, fit all columns', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const event = createEvent();

        subject.addMenuItems(event, true);

        expect(event.items).toHaveLength(5);
      });

      it('should translate all sort and fit item texts', () => {
        const subject = TestBed.inject(MepGridColumnContextMenuService);
        const transloco = TestBed.inject(TranslocoService);
        const event = createEvent();

        subject.addMenuItems(event, true);

        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.sortAscending');
        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.sortDescending');
        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.clearSorting');
        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.fitContent');
        expect(transloco.translate).toHaveBeenCalledWith('mepGrid.contextMenu.fitContentAllColumns');
      });

      describe('sort ascending', () => {
        it('should set sortOrder to asc for the column', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();

          subject.addMenuItems(event, true);
          event.items[0].onItemClick();

          expect(event.component.columnOption).toHaveBeenCalledWith('myField', 'sortOrder', 'asc');
        });
      });

      describe('sort descending', () => {
        it('should set sortOrder to desc for the column', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();

          subject.addMenuItems(event, true);
          event.items[1].onItemClick();

          expect(event.component.columnOption).toHaveBeenCalledWith('myField', 'sortOrder', 'desc');
        });
      });

      describe('clear sorting', () => {
        it('should call clearSorting on the component', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();

          subject.addMenuItems(event, true);
          event.items[2].onItemClick();

          expect(event.component.clearSorting).toHaveBeenCalled();
        });

        it('should be disabled when no column has an active sortOrder', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();
          event.component.getVisibleColumns.mockReturnValue([{ dataField: 'field1' }, { dataField: 'field2' }]);

          subject.addMenuItems(event, true);

          expect(event.items[2].disabled).toBe(true);
        });

        it('should be enabled when at least one column has an active sortOrder', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();
          event.component.getVisibleColumns.mockReturnValue([
            { dataField: 'field1', sortOrder: 'asc' },
            { dataField: 'field2' },
          ]);

          subject.addMenuItems(event, true);

          expect(event.items[2].disabled).toBe(false);
        });
      });

      describe('fit content', () => {
        it('should call fitColumn for the column', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();
          jest.spyOn(subject, 'fitColumn');

          subject.addMenuItems(event, true);
          event.items[3].onItemClick();

          expect(subject.fitColumn).toHaveBeenCalledWith(event.component, 'myField');
        });

        it('should mark the item as the beginning of a new group', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();

          subject.addMenuItems(event, true);

          expect(event.items[3].beginGroup).toBe(true);
        });
      });

      describe('fit all columns', () => {
        it('should call fitAllColumns', () => {
          const subject = TestBed.inject(MepGridColumnContextMenuService);
          const event = createEvent();
          jest.spyOn(subject, 'fitAllColumns');

          subject.addMenuItems(event, true);
          event.items[4].onItemClick();

          expect(subject.fitAllColumns).toHaveBeenCalledWith(event.component);
        });
      });
    });
  });

  describe('setupColumnAutoFitOnSeparatorDblClick', () => {
    let destroyed$: Subject<void>;

    const createGridStructure = () => {
      const gridElement = document.createElement('div');
      const headersContainer = document.createElement('div');
      headersContainer.className = 'dx-datagrid-headers';
      const headerRow = document.createElement('tr');
      headerRow.className = 'dx-header-row';
      headersContainer.appendChild(headerRow);
      gridElement.appendChild(headersContainer);
      return { gridElement, headerRow };
    };

    const addCell = (headerRow: HTMLElement, rightEdge: number): HTMLTableCellElement => {
      const cell = document.createElement('td') as HTMLTableCellElement;
      jest.spyOn(cell, 'getBoundingClientRect').mockReturnValue({ right: rightEdge } as DOMRect);
      headerRow.appendChild(cell);
      return cell;
    };

    const createComponent = (columns: any[]) => ({
      columnOption: jest.fn(),
      updateDimensions: jest.fn(),
      getVisibleColumns: jest.fn().mockReturnValue(columns),
    });

    const fireDblClick = (from: HTMLElement, clientX: number) => {
      from.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX }));
    };

    beforeEach(() => {
      destroyed$ = new Subject<void>();
    });

    afterEach(() => {
      destroyed$.complete();
    });

    it('should call fitColumn with the column dataField when double-clicking within threshold of a column edge', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const { gridElement, headerRow } = createGridStructure();
      const component = createComponent([{ dataField: 'myField' }]);
      const cell = addCell(headerRow, 100);
      jest.spyOn(subject, 'fitColumn');

      subject.setupColumnAutoFitOnSeparatorDblClick(gridElement, component, destroyed$);
      fireDblClick(cell, 105); // 5px from right edge — within 8px threshold

      expect(subject.fitColumn).toHaveBeenCalledWith(component, 'myField');
    });

    it('should use column name when dataField is absent', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const { gridElement, headerRow } = createGridStructure();
      const component = createComponent([{ name: 'namedColumn' }]);
      const cell = addCell(headerRow, 100);
      jest.spyOn(subject, 'fitColumn');

      subject.setupColumnAutoFitOnSeparatorDblClick(gridElement, component, destroyed$);
      fireDblClick(cell, 96); // 4px from right edge — within 8px threshold

      expect(subject.fitColumn).toHaveBeenCalledWith(component, 'namedColumn');
    });

    it('should not call fitColumn when double-click is outside the threshold', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const { gridElement, headerRow } = createGridStructure();
      const component = createComponent([{ dataField: 'myField' }]);
      const cell = addCell(headerRow, 100);
      jest.spyOn(subject, 'fitColumn');

      subject.setupColumnAutoFitOnSeparatorDblClick(gridElement, component, destroyed$);
      fireDblClick(cell, 50); // 50px from right edge — outside 8px threshold

      expect(subject.fitColumn).not.toHaveBeenCalled();
    });

    it('should not call fitColumn when double-click target is outside the header area', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const { gridElement } = createGridStructure();
      const outsideTarget = document.createElement('div');
      gridElement.appendChild(outsideTarget);
      const component = createComponent([{ dataField: 'myField' }]);
      jest.spyOn(subject, 'fitColumn');

      subject.setupColumnAutoFitOnSeparatorDblClick(gridElement, component, destroyed$);
      fireDblClick(outsideTarget, 100);

      expect(subject.fitColumn).not.toHaveBeenCalled();
    });

    it('should not call fitColumn for columns that have a type (selection or command columns)', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const { gridElement, headerRow } = createGridStructure();
      const component = createComponent([{ type: 'selection', dataField: 'myField' }]);
      const cell = addCell(headerRow, 100);
      jest.spyOn(subject, 'fitColumn');

      subject.setupColumnAutoFitOnSeparatorDblClick(gridElement, component, destroyed$);
      fireDblClick(cell, 100);

      expect(subject.fitColumn).not.toHaveBeenCalled();
    });

    it('should stop listening after destroyed$ emits', () => {
      const subject = TestBed.inject(MepGridColumnContextMenuService);
      const { gridElement, headerRow } = createGridStructure();
      const component = createComponent([{ dataField: 'myField' }]);
      const cell = addCell(headerRow, 100);
      jest.spyOn(subject, 'fitColumn');

      subject.setupColumnAutoFitOnSeparatorDblClick(gridElement, component, destroyed$);
      destroyed$.next();
      fireDblClick(cell, 100);

      expect(subject.fitColumn).not.toHaveBeenCalled();
    });
  });
});
