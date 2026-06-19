import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of, throwError } from 'rxjs';

import { DrawingsRenameReviewPopupFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsRenameReviewGridConfig } from './configuration/drawings-rename-review-grid.config';
import { DrawingsRenameReviewGridComponent } from './drawings-rename-review-grid.component';

describe('DrawingsRenameReviewGridComponent', () => {
  beforeEach(async () => {
    jest.resetAllMocks();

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

    const drawingsRenameReviewPopupFacadeStub = MockService(DrawingsRenameReviewPopupFacade, {
      renameDrawings$: EMPTY,
      selectedRenameDrawings$: EMPTY,
    });

    const drawingsApi = MockService(DrawingsApi, {
      allActiveAndInactiveDrawings$: of([]),
    });

    await TestBed.configureTestingModule({
      declarations: [DrawingsRenameReviewGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        {
          provide: DrawingsRenameReviewGridConfig,
          useFactory: () => gridConfigMock,
        },
        {
          provide: DrawingsRenameReviewPopupFacade,
          useFactory: () => drawingsRenameReviewPopupFacadeStub,
        },
        {
          provide: DrawingsApi,
          useFactory: () => drawingsApi,
        },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(DrawingsRenameReviewGridComponent, {
        set: {
          providers: [
            {
              provide: DrawingsRenameReviewGridConfig,
              useFactory: () => gridConfigMock,
            },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    let fixture: ComponentFixture<DrawingsRenameReviewGridComponent>;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.renameDrawings$ = of([
        {
          id: 'id-1',
          extractedDrawingName: 'extracted-drawing-name-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          id: 'id-2',
          extractedDrawingName: 'extracted-drawing-name-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ]);
      drawingsRenameReviewPopupFacade.selectedRenameDrawings$ = of([
        {
          id: 'id-1',
          extractedDrawingName: 'extracted-drawing-name-1',
          originalDrawingName: 'original-drawing-name-1',
        },
      ]);
      fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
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

    it('should assign datasource to show drawings for review rename', () => {
      expect(mepGrid.gridOptions.dataSource).toEqual([
        {
          id: 'id-1',
          extractedDrawingName: 'extracted-drawing-name-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          id: 'id-2',
          extractedDrawingName: 'extracted-drawing-name-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ]);
    });

    it('should show checkbox as selected when rename drawings are selected', () => {
      expect(mepGrid.gridOptions.selectedRowKeys).toEqual(['id-1']);
    });
  });

  describe('Edit Preparing > ', () => {
    let fixture: ComponentFixture<DrawingsRenameReviewGridComponent>;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.renameDrawings$ = of([
        {
          id: 'id-1',
          extractedDrawingName: 'extracted-drawing-name-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          id: 'id-2',
          extractedDrawingName: '',
          originalDrawingName: 'original-drawing-name-2',
        },
        {
          id: 'id-3',
          extractedDrawingName: '',
          originalDrawingName: 'original-drawing-name-3',
        },
        {
          id: 'id-4',
          extractedDrawingName: 'extracted-drawing-name-4',
          originalDrawingName: 'original-drawing-name-4',
        },
      ]);
      fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it('should not disable editor other than checkbox editor if extracted drawing is not valid', () => {
      const editorPreparingEvent: any = {
        type: 'textEditing',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'id-1',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-1',
          },
        },
        editorOptions: { disabled: false },
      };
      mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);

      expect(editorPreparingEvent.editorOptions.disabled).toBeFalsy();
    });

    describe('Row Checkbox Selection >', () => {
      it('should disable checkbox selection if extracted drawing name is empty', () => {
        const editorPreparingEvent: any = {
          type: 'selection',
          parentType: 'dataRow',
          row: {
            data: {
              id: 'id-1',
              extractedDrawingName: '',
              originalDrawingName: 'original-drawing-name-1',
            },
          },
          editorOptions: { disabled: false },
        };
        mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);

        expect(editorPreparingEvent.editorOptions.disabled).toBeTruthy();
      });

      it('should not disable checkbox selection if extracted drawing name is not empty', () => {
        const editorPreparingEvent: any = {
          type: 'selection',
          parentType: 'dataRow',
          row: {
            data: {
              id: 'id-1',
              extractedDrawingName: 'extracted-drawing-name-1',
              originalDrawingName: 'original-drawing-name-1',
            },
          },
          editorOptions: { disabled: false },
        };
        mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);

        expect(editorPreparingEvent.editorOptions.disabled).toBeFalsy();
      });
    });

    describe('Header Checkbox Selection >', () => {
      it('should show checkbox as checked when all valid drawing(s) is selected', () => {
        const editorPreparingEvent: any = {
          type: 'selection',
          parentType: 'headerRow',
          component: {
            option: (optionName: string) => {
              return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
            },
          },
          editorOptions: { value: false },
        };

        mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);

        expect(editorPreparingEvent.editorOptions.value).toBeTruthy();
      });

      it('should not show checkbox as checked when no drawing(s) is selected', () => {
        const editorPreparingEvent: any = {
          type: 'selection',
          parentType: 'headerRow',
          component: {
            option: (optionName: string) => {
              return optionName === 'selectedRowKeys' ? [] : undefined;
            },
          },
          editorOptions: { value: true },
        };
        mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);

        expect(editorPreparingEvent.editorOptions.value).toBeFalsy();
      });

      it('should show checkbox as partially checked when partial valid drawing(s) is selected', () => {
        const editorPreparingEvent: any = {
          type: 'selection',
          parentType: 'headerRow',
          component: {
            option: (optionName: string) => {
              return optionName === 'selectedRowKeys' ? ['id-1'] : undefined;
            },
          },
          editorOptions: { value: false },
        };
        mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);

        expect(editorPreparingEvent.editorOptions.value).toBeUndefined();
      });

      describe('Value changed >', () => {
        let editorPreparingEvent;

        beforeEach(() => {
          editorPreparingEvent = {
            type: 'selection',
            parentType: 'headerRow',
            component: {
              deselectAll: () => {},
              option: () => {},
              selectAll: () => {},
            },
            editorOptions: { value: false },
          };
          mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);
        });

        it('should assign checkbox previous value if value changes without triggering any checkbox event', () => {
          const valueChangedEvent: any = { previousValue: true, component: { option: () => {} } };
          jest
            .spyOn(editorPreparingEvent.component, 'option')
            .mockImplementation(() => 'selectedRowKeys')
            .mockReturnValue(['id-1', 'id-4']);
          jest.spyOn(valueChangedEvent.component, 'option');

          editorPreparingEvent.editorOptions.onValueChanged(valueChangedEvent);

          expect(valueChangedEvent.component.option).toHaveBeenCalledWith('value', true);
        });

        it('should not call preventDefault when select all checkbox is checked automatically', () => {
          const valueChangedEvent: any = { event: { preventDefault: () => {} }, value: true };
          jest
            .spyOn(editorPreparingEvent.component, 'option')
            .mockImplementation(() => 'selectedRowKeys')
            .mockReturnValue(['id-1', 'id-4']);
          jest.spyOn(valueChangedEvent.event, 'preventDefault');

          editorPreparingEvent.editorOptions.onValueChanged(valueChangedEvent);

          expect(valueChangedEvent.event.preventDefault).not.toHaveBeenCalled();
        });

        it('should deselect all checked row when select all checkbox is unchecked', () => {
          const valueChangedEvent: any = { event: { preventDefault: () => {} }, value: false };
          jest.spyOn(valueChangedEvent.event, 'preventDefault');
          jest
            .spyOn(editorPreparingEvent.component, 'option')
            .mockImplementation(() => 'selectedRowKeys')
            .mockReturnValue(['id-1', 'id-4']);
          jest.spyOn(editorPreparingEvent.component, 'deselectAll');

          editorPreparingEvent.editorOptions.onValueChanged(valueChangedEvent);

          expect(editorPreparingEvent.component.deselectAll).toHaveBeenCalled();
          expect(valueChangedEvent.event.preventDefault).toHaveBeenCalled();
        });

        it('should select all unchecked row when select all checkbox is checked', () => {
          const valueChangedEvent: any = { event: { preventDefault: () => {} }, value: true };
          jest.spyOn(valueChangedEvent.event, 'preventDefault');
          jest
            .spyOn(editorPreparingEvent.component, 'option')
            .mockImplementation(() => 'selectedRowKeys')
            .mockReturnValue(['id-1']);
          jest.spyOn(editorPreparingEvent.component, 'selectAll');

          editorPreparingEvent.editorOptions.onValueChanged(valueChangedEvent);

          expect(editorPreparingEvent.component.selectAll).toHaveBeenCalled();
          expect(valueChangedEvent.event.preventDefault).toHaveBeenCalled();
        });
      });
    });
  });

  describe('Selection Changed', () => {
    let fixture: ComponentFixture<DrawingsRenameReviewGridComponent>;
    let mepGrid: MEPGridComponent;

    beforeEach(() => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      drawingsRenameReviewPopupFacade.renameDrawings$ = of([
        {
          id: 'id-1',
          extractedDrawingName: 'extracted-drawing-name-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          id: 'id-2',
          extractedDrawingName: '',
          originalDrawingName: 'original-drawing-name-2',
        },
        {
          id: 'id-3',
          extractedDrawingName: '',
          originalDrawingName: 'original-drawing-name-3',
        },
        {
          id: 'id-4',
          extractedDrawingName: 'extracted-drawing-name-4',
          originalDrawingName: 'original-drawing-name-4',
        },
      ]);
      fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
      fixture.detectChanges();

      mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it(`should deselect rows which doesn't have valid extracted drawing name(s)`, () => {
      const editorPreparingEvent: any = {
        type: 'selection',
        parentType: 'headerRow',
        component: {
          option: (optionName: string) => {
            return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
          },
        },
        editorOptions: { value: false },
      };
      const checkboxIntializeEvent: any = { component: { option: () => {} } };
      mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);
      editorPreparingEvent.editorOptions.onInitialized(checkboxIntializeEvent);
      jest.spyOn(checkboxIntializeEvent.component, 'option');

      const selectionChangedEvent: any = {
        component: {
          deselectRows: () => {},
          getSelectedRowsData: () => {},
          keyOf: (data: any) => {
            return data.id;
          },
          option: (optionName: string) => {
            return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
          },
        },
        selectedRowsData: [
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-2',
          },
          {
            id: 'id-3',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-3',
          },
          {
            id: 'id-4',
            extractedDrawingName: 'extracted-drawing-name-4',
            originalDrawingName: 'original-drawing-name-4',
          },
        ],
      };
      jest.spyOn(selectionChangedEvent.component, 'deselectRows');
      mepGrid.gridOptions.onSelectionChanged(selectionChangedEvent);

      expect(selectionChangedEvent.component.deselectRows).toHaveBeenCalledWith(['id-2', 'id-3']);
    });

    it(`should check the select all checkbox when all valid extracted drawing name(s) selected`, () => {
      const editorPreparingEvent: any = {
        type: 'selection',
        parentType: 'headerRow',
        component: {
          option: (optionName: string) => {
            return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
          },
        },
        editorOptions: { value: false },
      };
      const checkboxIntializeEvent: any = { component: { option: () => {} } };
      mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);
      editorPreparingEvent.editorOptions.onInitialized(checkboxIntializeEvent);
      jest.spyOn(checkboxIntializeEvent.component, 'option');

      const selectionChangedEvent: any = {
        component: {
          deselectRows: () => {},
          getSelectedRowsData: () => {},
          keyOf: (data: any) => {
            data.id;
          },
          option: (optionName: string) => {
            return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
          },
        },
        selectedRowsData: [
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-2',
          },
          {
            id: 'id-3',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-3',
          },
          {
            id: 'id-4',
            extractedDrawingName: 'extracted-drawing-name-4',
            originalDrawingName: 'original-drawing-name-4',
          },
        ],
      };
      mepGrid.gridOptions.onSelectionChanged(selectionChangedEvent);

      expect(checkboxIntializeEvent.component.option).toHaveBeenCalledWith('value', true);
    });

    it(`should dispath an event when rename drawings are selected`, () => {
      const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
      jest.spyOn(drawingsRenameReviewPopupFacade, 'renameDrawingsSelected');
      const editorPreparingEvent: any = {
        type: 'selection',
        parentType: 'headerRow',
        component: {
          option: (optionName: string) => {
            return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
          },
        },
        editorOptions: { value: false },
      };
      const checkboxIntializeEvent: any = { component: { option: () => {} } };
      mepGrid.gridOptions.onEditorPreparing(editorPreparingEvent);
      editorPreparingEvent.editorOptions.onInitialized(checkboxIntializeEvent);
      jest.spyOn(checkboxIntializeEvent.component, 'option');

      const selectionChangedEvent: any = {
        component: {
          deselectRows: () => {},
          getSelectedRowsData: () => {
            return [
              {
                id: 'id-1',
                extractedDrawingName: 'extracted-drawing-name-1',
                originalDrawingName: 'original-drawing-name-1',
              },
              {
                id: 'id-4',
                extractedDrawingName: 'extracted-drawing-name-4',
                originalDrawingName: 'original-drawing-name-4',
              },
            ];
          },
          keyOf: (data: any) => {
            data.id;
          },
          option: (optionName: string) => {
            return optionName === 'selectedRowKeys' ? ['id-1', 'id-4'] : undefined;
          },
        },
        selectedRowsData: [
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-2',
          },
          {
            id: 'id-3',
            extractedDrawingName: '',
            originalDrawingName: 'original-drawing-name-3',
          },
          {
            id: 'id-4',
            extractedDrawingName: 'extracted-drawing-name-4',
            originalDrawingName: 'original-drawing-name-4',
          },
        ],
      };
      mepGrid.gridOptions.onSelectionChanged(selectionChangedEvent);

      expect(drawingsRenameReviewPopupFacade.renameDrawingsSelected).toHaveBeenCalledWith([
        {
          id: 'id-1',
          extractedDrawingName: 'extracted-drawing-name-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          id: 'id-4',
          extractedDrawingName: 'extracted-drawing-name-4',
          originalDrawingName: 'original-drawing-name-4',
        },
      ]);
    });
  });

  describe('Extension Methods', () => {
    describe('Unique Drawing Name Validator', () => {
      it('should return null if number text and drawing name is unique', async () => {
        const drawingApi = TestBed.inject(DrawingsApi);
        drawingApi.allActiveAndInactiveDrawings$ = of([]);
        const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
        drawingsRenameReviewPopupFacade.renameDrawings$ = of([
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: 'extracted-drawing-name-2',
            originalDrawingName: 'original-drawing-name-2',
            originalNumberText: 'original-number-text-2',
            extractTemplatedNumberText: 'extracted-number-text-2',
          },
        ]);

        const fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const editCellEvent: any = {
          data: {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
        };
        mepGrid.gridOptions.onEditingStart(editCellEvent);

        const drawingNameControl = { value: 'NewName' } as AbstractControl;
        const numberTextControl = { value: 'new number text' } as AbstractControl;

        const result = await firstValueFrom(
          component.uniqueDrawingNameAndNumberValidator(drawingNameControl, numberTextControl)
        );
        expect(result).toBeNull();
      });

      it('should return error if number text and drawing name is found in auto rename results', async () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.allActiveAndInactiveDrawings$ = of([]);
        const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
        drawingsRenameReviewPopupFacade.renameDrawings$ = of([
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
            extractedNumberText: 'extracted-number-text-1',
            originalNumberText: 'original-number-text-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: 'extracted-drawing-name-2',
            originalDrawingName: 'original-drawing-name-2',
            extractedNumberText: 'extracted-number-text-2',
            originalNumberText: 'original-number-text-2',
          },
        ]);

        const fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const editCellEvent: any = {
          data: {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
        };
        mepGrid.gridOptions.onEditingStart(editCellEvent);

        let drawingNameControl = { value: 'extracted-drawing-name-2' } as AbstractControl;
        let numberTextControl = { value: 'extracted-number-text-2' } as AbstractControl;

        let result = await firstValueFrom(
          component.uniqueDrawingNameAndNumberValidator(drawingNameControl, numberTextControl)
        );
        expect(result).toEqual({ duplicateNameAndNumber: true });

        drawingNameControl = { value: 'extracted-number-text-2 - extracted-drawing-name-2' } as AbstractControl;
        numberTextControl = { value: undefined } as AbstractControl;
        result = await firstValueFrom(
          component.uniqueDrawingNameAndNumberValidator(drawingNameControl, numberTextControl)
        );
        expect(result).toEqual({ duplicateNameAndNumber: true });
      });

      it('should return error when number text and drawing name is found in the estimate', async () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.allActiveAndInactiveDrawings$ = of([
          {
            id: 'id-1',
            name: 'original-name',
            numberText: 'original-number',
          },
          {
            id: 'id-2',
            name: 'duplicate-name',
            numberText: 'duplicate-number',
          },
        ] as any);
        const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
        drawingsRenameReviewPopupFacade.renameDrawings$ = of([
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: 'extracted-drawing-name-2',
            originalDrawingName: 'original-drawing-name-2',
          },
        ]);

        const fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const editCellEvent: any = {
          data: {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
        };
        mepGrid.gridOptions.onEditingStart(editCellEvent);

        const drawingNameControl = { value: 'duplicate-name' } as AbstractControl;
        const numberTextControl = { value: 'duplicate-number' } as AbstractControl;

        const result = await firstValueFrom(
          component.uniqueDrawingNameAndNumberValidator(drawingNameControl, numberTextControl)
        );

        expect(result).toEqual({ duplicateNameAndNumber: true });
      });

      it('should handle service error', async () => {
        const drawingsApi = TestBed.inject(DrawingsApi);
        drawingsApi.allActiveAndInactiveDrawings$ = throwError('Service error');
        const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
        drawingsRenameReviewPopupFacade.renameDrawings$ = of([
          {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
          {
            id: 'id-2',
            extractedDrawingName: 'extracted-drawing-name-2',
            originalDrawingName: 'original-drawing-name-2',
          },
        ]);

        const fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const editCellEvent: any = {
          data: {
            id: 'id-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            originalDrawingName: 'original-drawing-name-1',
          },
        };
        mepGrid.gridOptions.onEditingStart(editCellEvent);

        const drawingNameControl = { value: 'newName' } as AbstractControl;
        const numberTextControl = { value: 'new number text' } as AbstractControl;

        const result = await firstValueFrom(
          component.uniqueDrawingNameAndNumberValidator(drawingNameControl, numberTextControl)
        );
        expect(result).toBeNull();
      });
    });

    describe('Save Drawing Name', () => {
      ['', undefined, null, '12345'].forEach((numberTextCase) => {
        it(`should dispatch an event and update both drawing name and number text (${numberTextCase}) when saved`, () => {
          const drawingsRenameReviewPopupFacade = TestBed.inject(DrawingsRenameReviewPopupFacade);
          jest.spyOn(drawingsRenameReviewPopupFacade, 'drawingNameAndNumberOverwritten');
          const fixture = TestBed.createComponent(DrawingsRenameReviewGridComponent);
          const component = fixture.componentInstance;
          component.mepGrid = <any>{
            dxGrid: {
              instance: {
                cellValue: jest.fn().mockName('cellValue'),
              },
            },
          };
          fixture.detectChanges();

          const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const editCellEvent: any = {
            rowIndex: 0,
            data: {
              id: 'id-1',
              extractedDrawingName: 'extracted-drawing-name-1',
              originalDrawingName: 'original-drawing-name-1',
            },
          };
          mepGrid.gridOptions.onEditingStart(editCellEvent);

          component.saveNewDrawingNameAndNumber(editCellEvent, 'newName', numberTextCase);

          expect(drawingsRenameReviewPopupFacade.drawingNameAndNumberOverwritten).toHaveBeenCalledWith(
            editCellEvent.data,
            'newName',
            numberTextCase
          );
          expect(component.mepGrid.dxGrid.instance.cellValue).toHaveBeenCalledWith(
            0,
            'extractedDrawingName' as any,
            'newName'
          );
          expect(component.mepGrid.dxGrid.instance.cellValue).toHaveBeenCalledWith(
            0,
            'extractedNumberText' as any,
            numberTextCase
          );
        });
      });
    });
  });
});
