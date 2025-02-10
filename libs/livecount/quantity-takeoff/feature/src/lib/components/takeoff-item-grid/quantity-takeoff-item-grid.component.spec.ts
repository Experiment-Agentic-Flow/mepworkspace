import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { QuantityTakeoffManagerFacade, QuantityTakeoffFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';
import { ChangeDetectorRef } from '@angular/core';
import { of, Subject, take } from 'rxjs';
import { ColumnOptions, OriginType, QuantityTakeoffItem, QuantityTakeoffItemType, UpdateItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { fakeAsync, flush, tick } from '@angular/core/testing';
import DataSource from 'devextreme/data/data_source';
import { MEPColumnOptions, MEPGridComponent, MEPGridOptions, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';

jest.mock('jquery', () => {
  return {
    __esModule: true,
    $: jest.fn(),
    default: jest.fn()
  };
});

interface TestSubject {
  component: TakeoffItemGridComponent;
  gridConfig: jest.Mocked<Partial<TakeoffItemGridConfig>>;
  translocoService: jest.Mocked<Partial<TranslocoService>>;
  quantityTakeoffManagerFacade: jest.Mocked<Partial<QuantityTakeoffManagerFacade>>;
  stateService: jest.Mocked<Partial<StateService>>;
  quantityTakeoffFacade: jest.Mocked<Partial<QuantityTakeoffFacade>>;
  toastService: jest.Mocked<Partial<MepToastService>>;
  dialogService: jest.Mocked<Partial<MepDialogService>>;
  sessionStorage: jest.Mocked<Partial<SessionStorageService>>;
  mepGridViewsApiService: jest.Mocked<Partial<MepGridViewsApi>>;
  estimatesApi: jest.Mocked<Partial<EstimatesApi>>;
  changeDetectorRef: jest.Mocked<Partial<ChangeDetectorRef>>;
}

const testSubject: Partial<TestSubject> = {};

describe(TakeoffItemGridComponent.name, () => {
  beforeEach(() => {
    testSubject.gridConfig = {
      initializeConfigurations: jest.fn(),
      getDataSourceConfiguration: jest.fn(),
      validateGridEditEvent: jest.fn(),
      getPropertiesColumnConfiguration: jest.fn().mockImplementation((value) => value),
      getAllApplicableColumns: jest.fn().mockImplementation(() => []),
      getCustomCellDisplayValue: jest.fn(),
      validEditOperations: [
        ValidEditOperations.filtering,
        ValidEditOperations.orderChange,
        ValidEditOperations.resizing,
        ValidEditOperations.sorting,
      ],
    };
    testSubject.translocoService = { translate: jest.fn() };
    testSubject.quantityTakeoffManagerFacade = {
      columnOptions$: new Subject<ColumnOptions>(),
      selectedRowItem$: new Subject<QuantityTakeoffItem>(),
      isTakeoffItemDeleted$: new Subject<boolean>(),
      quantityTakeoffIdsForDeletion$: new Subject<string[]>(),
      isTakeoffManagerLoaded$: new Subject<boolean>(),
      isGridEdited$: new Subject<boolean>(),
      isQuantityRestored$: new Subject<boolean>(),
      setGridEdited: jest.fn(),
      loadColumnOptions: jest.fn(),
      resetQuantityTakeoffIdsAndIsTakeoffItemDeleted: jest.fn(),
      resetIsTakeoffManagerLoaded: jest.fn(),
      updateItemType: jest.fn(),
      rowSelected: jest.fn(),
      setCurrentGridState: jest.fn(),
      deleteQuantityTakeoffItem: jest.fn()
    };
    testSubject.stateService = {
      isAnnotationGroupDeleted$: new Subject<boolean>(),
      isAnnotationGroupDeletionFailed$: new Subject<boolean>(),
      isApplicationSettingsGroupExists$: new Subject<boolean>(),
      selectedView$: new Subject<View>(),
      isGridViewUpdated$: new Subject<boolean>(),
      deleteAnnotationGroupsByQuantityTakeoffIds: jest.fn(),
      getAllMepGridViews: jest.fn(),
      setSelectedView: jest.fn(),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      updateMepGridView: jest.fn()
    };
    testSubject.quantityTakeoffFacade = {
      quantityTakeoffCommitted$: new Subject<{ payload: QuantityTakeoffItem; type: string }>()
    };
    testSubject.toastService = {
      success: jest.fn(),
      error: jest.fn()
    };
    testSubject.dialogService = {
      customDialog: jest.fn()
    };
    testSubject.sessionStorage = {
      set: jest.fn()
    };
    testSubject.mepGridViewsApiService = {
      setDefaultView: jest.fn()
    };
    testSubject.estimatesApi = { selectedEstimate$: new Subject<Estimate>() };
    testSubject.changeDetectorRef = { detectChanges: jest.fn() };
    testSubject.component = new TakeoffItemGridComponent(
      testSubject.gridConfig as unknown as TakeoffItemGridConfig,
      testSubject.translocoService as unknown as TranslocoService,
      testSubject.quantityTakeoffManagerFacade as unknown as QuantityTakeoffManagerFacade,
      testSubject.stateService as unknown as StateService,
      testSubject.quantityTakeoffFacade as unknown as QuantityTakeoffFacade,
      testSubject.toastService as unknown as MepToastService,
      testSubject.dialogService as unknown as MepDialogService,
      testSubject.sessionStorage as unknown as SessionStorageService,
      testSubject.mepGridViewsApiService as unknown as MepGridViewsApi,
      testSubject.estimatesApi as unknown as EstimatesApi,
      testSubject.changeDetectorRef as unknown as ChangeDetectorRef,
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('ngOnInit', () => {
    it('should set grid edited to false', () => {
      testSubject.component.ngOnInit();

      expect(testSubject.quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(false);
    });

    describe('runInitialization', () => {
      const estimate = { id: 'Estimate' } as Estimate;
      const columnOptions = { } as ColumnOptions;
      const dataSource = {
        reload: jest.fn() as any,
        items: jest.fn().mockImplementation(() => []) as any
      } as DataSource;
      beforeEach(() => {
        testSubject.estimatesApi.selectedEstimate$ = of(estimate);
        testSubject.quantityTakeoffManagerFacade.columnOptions$ = of(columnOptions);
        testSubject.gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
        testSubject.gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
        testSubject.component[`gridConfig`] = {
          ...testSubject.component[`gridConfig`],
          ...getBareMinimumGridConfig() as any
        };
        testSubject.component.mepGrid = {
          dxGrid: {
            instance: {
              on: jest.fn() as any,
              columnOption: jest.fn() as any,
              state: jest.fn() as any,
              getVisibleColumns: jest.fn().mockImplementation(() => []) as any,
              repaint: jest.fn() as any,
              deleteColumn: jest.fn() as any,
              addColumn: jest.fn() as any,
              closeEditCell: jest.fn() as any,
              instance: jest.fn() as any,
              deselectAll: jest.fn() as any
            },
            _setOption: jest.fn() as any,
            dataSource: {
              reload: jest.fn() as any
            }
          }
        } as MEPGridComponent;
      });

      it('should trigger a call to load column options', async () => {
        await testSubject.component[`runInitialization`]();

        expect(testSubject.quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalledWith(estimate.id);
      });

      it('should make a call to initialize grid configuration', async () => {
        await testSubject.component[`runInitialization`]();

        expect(testSubject.gridConfig.initializeConfigurations).toHaveBeenCalledWith(estimate, columnOptions);
      });

      it('should make a call to configure data source for the grid', async () => {
        await testSubject.component[`runInitialization`]();

        expect(testSubject.gridConfig.getDataSourceConfiguration).toHaveBeenCalledWith(estimate.id);
      });

      it('should setup the grid options', async () => {
        await testSubject.component[`runInitialization`]();

        expect(testSubject.component.gridOptions).toEqual(
          expect.objectContaining({
            masterDetail: expect.objectContaining({
              enabled: true,
              template: 'takeoffElementGridTemplate',
            }),
            scrolling: expect.objectContaining({
              showScrollbar: 'onHover',
              rowRenderingMode: 'virtual',
              mode: 'virtual',
            }),
            columnAutoWidth: false,
            paging: expect.objectContaining({ pageSize: 100 }),
            editing: expect.objectContaining({
              mode: 'cell',
              trimValues: true,
            }),
            disabled: false,
            sorting: expect.objectContaining({ mode: 'multiple' }),
            remoteOperations: true,
            toolbarOptions: expect.objectContaining({
              visible: true,
              items: [
                expect.objectContaining({ id: 'selectView' }),
                expect.objectContaining({ id: 'viewMenus' }),
                expect.objectContaining({ id: 'columnOptions' }),
                expect.objectContaining({ id: 'addTakeoffElementButton' }),
                expect.objectContaining({ id: 'deleteItemButton' }),
                expect.objectContaining({ id: 'downloadTakeoffDataButton' }),
                expect.objectContaining({ id: 'addTakeoffButton' }),
              ]
            } as MEPToolbarOptions)
          } as MEPGridOptions)
        );
      });

      it('should add the cellClick event listener for the grid', async () => {
        await testSubject.component[`runInitialization`]();

        expect(testSubject.component.mepGrid.dxGrid.instance.on).toHaveBeenCalledWith('cellClick', testSubject.component.onCellClick);
      });

      describe('Default view', () => {
        const columnsAlwaysToShow = ['A', 'B', 'C'];
        const additionalColumnsToShow = ['D', 'E', 'F'];
        const columnOptions = [...columnsAlwaysToShow, ...additionalColumnsToShow].map((x, i) => ({
          dataField: x,
          name: x,
          dataType: 'string',
          width: 20 + i,
          fixed: true,
        } as MEPColumnOptions));

        beforeEach(() => {
          testSubject.component[`gridConfig`].quantityTakeoffItemDetailColumns = columnsAlwaysToShow;
          testSubject.component[`gridConfig`].options.columns = columnOptions;
        });

        describe('when columns to show is blank', () => {
          beforeEach(() => {
            testSubject.component[`gridConfig`].columnsToShow = [];
          });

          it('should set visible to only the columns that are always intended to be shown', async () => {
            await testSubject.component[`runInitialization`]();

            const expectedDefaultView = {
              id: 'QUANTITY_TAKEOFF_DEFAULT_VIEW',
              isDefaultView: true,
              gridConfig: {
                columns: [
                  ...columnOptions
                    .filter((x) => columnsAlwaysToShow.includes(x.name))
                    .map((x, i) => ({ ...x, visible: true, visibleIndex: i+1 })),

                  ...columnOptions
                    .filter((x) => !columnsAlwaysToShow.includes(x.name))
                    .map((x, i) => ({ ...x, visible: false })),
                ],
              },
            } as View

            expect(testSubject.component.defaultView).toEqual(
              expect.objectContaining(expectedDefaultView)
            );
            expect(testSubject.mepGridViewsApiService.setDefaultView).toHaveBeenCalledWith(
              expect.objectContaining(expectedDefaultView)
            );
          });
        });

        describe('when columns to show is NOT blank', () => {
          beforeEach(() => {
            testSubject.component[`gridConfig`].columnsToShow = additionalColumnsToShow;
          });

          it('should set visible to all the columns', async () => {
            await testSubject.component[`runInitialization`]();

            const expectedDefaultView = {
              id: 'QUANTITY_TAKEOFF_DEFAULT_VIEW',
              isDefaultView: true,
              gridConfig: {
                columns: columnOptions.map((x, i) => ({ ...x, visible: true, visibleIndex: i+1 })),
              }
            } as View

            expect(testSubject.component.defaultView).toEqual(
              expect.objectContaining(expectedDefaultView)
            );
            expect(testSubject.mepGridViewsApiService.setDefaultView).toHaveBeenCalledWith(
              expect.objectContaining(expectedDefaultView)
            );
          });
        });
      });

      describe('Other tests', () => {
        beforeEach(async () => {
          await testSubject.component[`runInitialization`]();
        });

        describe('onSelectionChanged', () => {
          it('should updated the selected row data on change', () => {
            const spy = jest.spyOn(testSubject.component as any, `onSelectionChanged`);
            testSubject.component.isRowSelected = true;
            let row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
            };
  
            testSubject.component.gridOptions.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [row] } as any);
  
            // this is just to test that the method being assigned is the component method
            expect(spy).toHaveBeenCalled();
            expect(testSubject.quantityTakeoffManagerFacade.rowSelected).toHaveBeenCalledWith(row);
          });
        });
  
        describe('itemClicked', () => {
          it('should emit when add takeoff button clicked', () => {
            let spy = jest.spyOn(testSubject.component.addTakeoff, 'emit');
            let selectedTakeoffIdSpy = jest.spyOn(testSubject.component.selectedTakeoffId, 'emit');
  
            testSubject.component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffButton').itemClicked({});
  
            expect(spy).toHaveBeenCalled();
            expect(selectedTakeoffIdSpy).toHaveBeenCalled();
          });
        });
  
        it('should set up columns by job item type when takeoff manager is loaded for the first time', (done) => {
          testSubject.component.isColumnOptionsChangesPending = false;
          testSubject.component.loaderEnabled = false;
          testSubject.component.selectedView = { id: 'default', name: 'Default', isDefaultView: true };
  
          testSubject.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$.pipe(take(1)).subscribe(() => {
            expect(testSubject.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded).toHaveBeenCalled();
            expect(testSubject.component.hasQuantityTakeoffIds).toBeFalsy();
            expect(testSubject.component.isGridLoaded).toBeTruthy();
            done();
          });
  
          (testSubject.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);
        });

        it('should select the row item when the store is updated', (done) => {
          const row = { id: '1' } as QuantityTakeoffItem;
          
          testSubject.quantityTakeoffManagerFacade.selectedRowItem$.pipe(take(1)).subscribe(() => {
            expect(testSubject.component.selectedRow).toEqual(row);
            done();
          });

          (testSubject.quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);
        });

        describe('deleteTakeoffItem', () => {
          const selectedRow = { id: '123456' } as QuantityTakeoffItem;
          const deleteTakeoffItemDialogOptions = {
            isCloseDisabled: false,
            dialogHeight: 'auto',
            dialogMinHeight: '120px',
            dialogWidth: '316px',
            title: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffHeader',
            primaryButtonText: 'quantityTakeoffFeature.deleteTakeoff.delete',
            secondaryButtonText: 'quantityTakeoffFeature.cancel',
            useInnerHTML: true,
          };
          const dialogResult = {
            afterClosed$: new Subject<boolean>()
          };

          beforeEach(() => {
            testSubject.translocoService.translate.mockImplementation((param) => param);
            testSubject.dialogService.customDialog.mockReturnValue(dialogResult);
          });

          it('should show dialog with the message for takeoff item if item is being deleted', () => {
            selectedRow.parentId = null;
            testSubject.component.selectedRow = selectedRow;
            const item = testSubject.component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'
            );

            testSubject.component.deleteTakeoffItem();

            expect(testSubject.dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffMessage'
            });
          });

          it('should show dialog with the message for takeoff element if element is being deleted', () => {
            selectedRow.parentId = 'parent';
            testSubject.component.selectedRow = selectedRow;

            testSubject.component.deleteTakeoffItem();

            expect(testSubject.dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffElementMessage'
            });
          });

          it('should delete the item if confirmation is provided from the dialog', (done) => {
            testSubject.component.selectedRow = selectedRow;
            testSubject.component.deleteTakeoffItem();

            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(testSubject.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).toHaveBeenCalledWith(selectedRow.id);
              done();
            });

            dialogResult.afterClosed$.next(true);
          });

          it('should NOT delete the item if delete is canceled on confirmation prompt', (done) => {
            testSubject.component.selectedRow = selectedRow;
            testSubject.component.deleteTakeoffItem();

            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(testSubject.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).not.toHaveBeenCalledWith(selectedRow.id);
              done();
            });

            dialogResult.afterClosed$.next(false);
          });

          it('should be triggered from toolbar item click', () => {
            const deleteMethodSpy = jest.spyOn(testSubject.component, 'deleteTakeoffItem');
            selectedRow.parentId = null;
            testSubject.component.selectedRow = selectedRow;
            const item = testSubject.component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'
            );

            item.itemClicked({});

            expect(deleteMethodSpy).toHaveBeenCalled();
          });
        });

        describe('deleteButton', () => {
          it('should be disabled if no rows are selected', (done) => {
            testSubject.component[`selectedRows`].next([]);

            const item = testSubject.component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'
            );
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeTrue();
              done();
            });
          });

          it('should enable if grid row selected', (done) => {
            testSubject.component[`selectedRows`].next([{ id: '1' } as QuantityTakeoffItem]);

            const item = testSubject.component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'
            );
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeFalse();
              done();
            });
          });
        });

        it('should delete annotation group when deleted takeoff item has annotation', () => {
          (testSubject.quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (testSubject.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(['item1', 'item2']);

          expect(testSubject.component.hasQuantityTakeoffIds).toBeTrue();
          expect(testSubject.stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['item1', 'item2']);
        });

        it('should delete annotation group and show success toast when deleted takeoff item has no annotation', () => {
          const successMessage = 'Success';
          testSubject.translocoService.translate.mockReturnValueOnce(successMessage);
          (testSubject.quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (testSubject.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next([]);
          (testSubject.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(false);
          (testSubject.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

          expect(testSubject.component.hasQuantityTakeoffIds).toBeFalsy();
          expect(testSubject.stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          expect(testSubject.toastService.success).toHaveBeenCalledWith(successMessage);
        });

        it('should show success toast when annotation group deleted successfully', () => {
          const successMessage = 'Success';
          testSubject.translocoService.translate.mockReturnValueOnce(successMessage);
          testSubject.component.hasQuantityTakeoffIds = true;
          (testSubject.quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (testSubject.stateService.isAnnotationGroupDeleted$ as Subject<boolean>).next(true);

          expect(
            testSubject.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted
          ).toHaveBeenCalled();
          expect(testSubject.toastService.success).toHaveBeenCalledWith(successMessage);
        });

        it('should show error toast when annotation group deletion has failed', () => {
          const errorMessage = 'error';
          testSubject.translocoService.translate.mockReturnValueOnce(errorMessage);
          testSubject.component.hasQuantityTakeoffIds = true;
          (testSubject.quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (testSubject.stateService.isAnnotationGroupDeletionFailed$ as Subject<boolean>).next(true);

          expect(
            testSubject.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted
          ).toHaveBeenCalled();
          expect(testSubject.toastService.error).toHaveBeenCalledWith(errorMessage);
        });

        it('should assign selected view from state service and set current grid state', () => {
          const view: View = {
            id: 'view-id',
            name: 'view-name',
            gridConfig: {
              columns: [
                {
                  visibleIndex: 1,
                  dataField: 'itemDescription',
                  name: 'itemDescription',
                  dataType: 'string',
                  visible: true,
                  fixed: true,
                },
              ],
            },
          };
          let spy = jest.spyOn(testSubject.component.viewHiddenColumnInfo, 'emit');

          (testSubject.stateService.selectedView$ as Subject<View>).next(view);

          expect(testSubject.component.selectedView).toBe(view);
          expect(testSubject.quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(view.gridConfig);
          expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: undefined });
          expect(testSubject.sessionStorage.set).toHaveBeenCalledWith(USER_SELECTED_VIEW, 'view-name');
        });

        it('should show toastbar on update success based on the flag from state service', () => {
          const successMessage = 'Success';
          testSubject.translocoService.translate.mockReturnValueOnce(successMessage);
          testSubject.component.selectedView = { isDefaultView: false } as View

          (testSubject.stateService.isGridViewUpdated$ as Subject<boolean>).next(true);

          expect(testSubject.toastService.success).toHaveBeenCalledWith(successMessage);
          expect(testSubject.stateService.setIsGridUpdated).toHaveBeenCalledWith(false);
        });

        it('On Cell click it should select the annotation that is linked', () => {
          let emitterSpy = jest.spyOn(testSubject.component.selectedTakeoffId, 'emit');

          testSubject.component.onCellClick({
            column: { name: 'count' },
            data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
          } as any);

          expect(emitterSpy).toHaveBeenCalledWith('1');
        });

        it('On Cell click it should emit clearSelectedAnnotation, if the select filed does not have annotation linked', () => {
          let emitterSpy = jest.spyOn(testSubject.component.selectedTakeoffId, 'emit');
          testSubject.component[`gridConfig`].clearSelectedAnnotation = 'abc';

          testSubject.component.onCellClick({
            column: { name: 'width' },
            data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
          } as any);

          expect(emitterSpy).toHaveBeenCalledWith('abc');
        });

        it('should get Application Settings Group if exists', () => {
          (testSubject.stateService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(true);

          expect(testSubject.stateService.getAllMepGridViews).toHaveBeenCalled();
        });

        it('should set default view as selected view if there are NO application settings available', () => {
          (testSubject.stateService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(false);

          expect(testSubject.stateService.setSelectedView).toHaveBeenCalledWith(testSubject.component.defaultView);
        });

        it('should set isGridEdited flag accordingly on facade flag change', () => {
          (testSubject.quantityTakeoffManagerFacade.isGridEdited$ as Subject<boolean>).next(true);
          expect(testSubject.component.isGridEdited).toBeTruthy();

          (testSubject.quantityTakeoffManagerFacade.isGridEdited$ as Subject<boolean>).next(false);
          expect(testSubject.component.isGridEdited).toBeFalsy();
        });

        it('should set the current grid state on custom view save', () => {
          (testSubject.component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ });
          const gridState = {
            columns: [
              {
                visibleIndex: 2,
                dataField: 'itemType',
                name: 'itemType',
                dataType: 'string',
                visible: true,
                fixed: true,
                visibleWidth: undefined,
              },
            ],
            filterValue: null,
            pageIndex: 0,
            pageSize: 50,
            searchText: '',
          }

          testSubject.component.gridOptions.stateStoring.customSave(gridState);

          expect(testSubject.quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(gridState);
          expect(testSubject.component.currentGridStateInfo).toEqual(gridState);
        });

        it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined on state storing customSave', () => {
          (testSubject.component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ });
          const gridState = {
            columns: [
              {
                visibleIndex: 2,
                dataField: 'itemType',
                name: 'itemType',
                dataType: 'string',
                visible: true,
                fixed: true,
                visibleWidth: undefined,
              },
            ],
            filterValue: null,
            pageIndex: 0,
            pageSize: 50,
            searchText: '',
          }

          testSubject.component.gridOptions.stateStoring.customSave(gridState);

          expect(testSubject.quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(gridState);
          expect(testSubject.component.currentGridStateInfo).toEqual(gridState);
        });

        it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined on state storing customSave', () => {
          (testSubject.component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ visibleWidth: 300 });
          const gridState = {
            columns: [
              {
                visibleIndex: 2,
                dataField: 'itemType',
                name: 'itemType',
                dataType: 'string',
                visible: true,
                fixed: true,
                visibleWidth: undefined,
              },
            ],
            filterValue: null,
            pageIndex: 0,
            pageSize: 50,
            searchText: '',
          };
          const expectedGridState = {
            ...gridState,
            columns: gridState.columns.map(x => ({ ...x, visibleWidth: 300  }))
          };

          testSubject.component.gridOptions.stateStoring.customSave(gridState);

          expect(testSubject.quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(expectedGridState);
          expect(testSubject.component.currentGridStateInfo).toEqual(expectedGridState);
        });

        describe('onOptionChanged', () => {
          describe('on Editing Grid ', () => {
            beforeEach(() => {
              testSubject.component.isGridLoaded = true;
              testSubject.component.isGridEdited = false;
            });
  
            it('should not show edited tag on unwanted mouse and edit events', () => {
              testSubject.component.gridOptions.onOptionChanged({ fullName: 'hoveredElement'} as any);
              expect(testSubject.component.isGridEdited).toBeFalse();
  
              testSubject.component.gridOptions.onOptionChanged({ fullName: 'paging.pageIndex'} as any);
              expect(testSubject.component.isGridEdited).toBeFalsy();
            });
  
            it('should show edited tag on column width change', async () => {
              (testSubject.gridConfig.validateGridEditEvent as jest.Mock).mockReturnValueOnce(true);
              const optionChangedArgs = <any>{
                fullName: 'columns[0].width',
                value: 100,
                previousValue: 10,
              };
              
              testSubject.component.gridOptions.onOptionChanged(optionChangedArgs);
  
              expect(testSubject.component.isGridEdited).toBeTruthy();
            });
          });

          it('should set the isColumnFilterActive flag to true if column filter is applied', () => {
            testSubject.component.isGridLoaded = false;
            testSubject.component[`isColumnFilterActive`] = false
            const event = { fullName: 'columns[1].filterValue', value: 'not null' };

            testSubject.component[`onOptionChanged`](event);

            expect(testSubject.component[`isColumnFilterActive`]).toBeTrue();
          });

          it('should make a call to set the visible column list if the order is changed', () => {
            const getVisibleColumnsListSpy = jest.spyOn(testSubject.component as any, 'getVisibleColumnsList');
            testSubject.component.isGridLoaded = false;
            const event = { fullName: 'columns[1].visibleIndex' };

            testSubject.component[`onOptionChanged`](event);

            expect(getVisibleColumnsListSpy).toHaveBeenCalled();
          });
        })

        it('should save the current grid state on save changes', () => {
          testSubject.component.isGridEdited = true;
          testSubject.component.currentGridStateInfo = { columns: [] };
          testSubject.component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
          testSubject.component.hiddenColumnsList = [{ id: 'origin', text: 'Origin' }];

          testSubject.component.saveCurrentGridState();

          expect(testSubject.stateService.updateMepGridView).toHaveBeenCalledWith(testSubject.component.selectedView.id, 'Value', {
            gridConfig: { columns: [] },
            hiddenColumnsInfo: ['origin'],
          });
          expect(testSubject.quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(false);
        });

        describe('Column Options', () => {
          it('should have column options on toolbar items', () => {
            expect(testSubject.component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();
          });

          it('should apply the hidden and visible columns settings on Apply changes', async () => {
            const spy = jest.spyOn(testSubject.component[`visibleColumnsListChange$`], 'next');
            (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            testSubject.component.hiddenColumnsList = undefined;

            const applyChangesEvent = { visibleList: [{ id: 'itemDescription', text: 'Item Description' }] };
            testSubject.component.onApplyChanges(applyChangesEvent);

            expect(testSubject.component.updatedVisibleColumnsList).toEqual(applyChangesEvent.visibleList);
            expect(testSubject.component.isColumnOptionsChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(applyChangesEvent.visibleList)
          });

          it('should set up column options changes when takeoff manager is loaded with the data', () => {
            let spy = jest.spyOn(testSubject.component.viewHiddenColumnInfo, 'emit');
            (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            jest.spyOn(testSubject.component, 'getCurrentApplicableVisibleColumns').mockReturnValueOnce([
              { name: 'itemDescription', caption: 'Item Description' },
              { name: 'propertyName,pset', caption: 'propertyName,pset' },
            ]);
            testSubject.component.selectedView = { id: 'default', name: 'Default' };
            testSubject.component.isColumnOptionsChangesPending = true;
            testSubject.component.updatedVisibleColumnsList = [
              { id: 'itemDescription', text: 'Item Description' },
              { id: 'Family_type,pset', text: 'Family_type,pset' },
            ];
            
            (testSubject.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

            expect(testSubject.quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(true);
            expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: [] });
            expect(testSubject.component.isColumnOptionsChangesPending).toBeFalsy();
            expect(testSubject.component.mepGrid.dxGrid.instance.addColumn).toHaveBeenCalledTimes(1);
          });
        });

        it('should update the hidden and visible columns settings on panel close', () => {
          const columns = [
            { name: 'itemDescription', caption: 'Item Description', type: 'abc' },
            { name: 'itemType', caption: 'Item type', type: 'abc' },
            { name: 'width', caption: 'width', type: 'abc' },
            { name: 'count', caption: 'count', type: 'abc' },
          ];
          const visibleColumns = columns.slice(0, 3);
          (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce(visibleColumns);
          (testSubject.component[`gridConfig`].getAllApplicableColumns as jest.Mock).mockReturnValueOnce(columns.map(x => x.name));
          testSubject.component.gridOptions.columns = columns as any;

          testSubject.component.updateVisibleAndHiddenList();

          expect(testSubject.component.visibleColumnsList).toEqual(
            visibleColumns.map((x) => ({
              id: x.name,
              text: x.caption,
            }))
          );
          expect(testSubject.component.hiddenColumnsList).toEqual([
            { id: 'count', text: 'count' }
          ]);
        });

        it('should remove the unit appended to each quantity column name from the visible columns list and hidden columns list', () => {
          const columns = [
            { name: 'itemDescription', caption: 'Item Description', type: '' },
            { name: 'itemType', caption: 'Item Type', type: '' },
            { name: 'length', caption: 'Length (ft)', type: '' },
            { name: 'property (1),prop', caption: 'property (1)', type: '' },
            { name: 'property (2),prop', caption: 'property (2)', type: '' },
          ];
          const visibleColumns = columns.slice(0, 4);
          (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce(visibleColumns);
          (testSubject.component[`gridConfig`].getAllApplicableColumns as jest.Mock).mockReturnValueOnce(columns.map(x => x.name));
          testSubject.component.gridOptions.columns = columns as any;

          testSubject.component.updateVisibleAndHiddenList();

          expect(testSubject.component.visibleColumnsList).toEqual([
            { id: 'itemDescription', text: 'Item Description' },
            { id: 'itemType', text: 'Item Type' },
            { id: 'length', text: 'Length' },
            { id: 'property (1),prop', text: 'property (1)' },
          ]);
          expect(testSubject.component.hiddenColumnsList).toEqual([
            { id: 'property (2),prop', text: 'property (2)' },
          ]);
        });

        describe('onRowUpdating', () => {
          it('should call updateItemType with correct arguments on row updating', () => {
            const event = { newData: { itemType: 'window' }, key: 'itemId1', oldData: { estimateId: 'estimateId1' } };
            const expectedUpdateItemTypeRequest: UpdateItemType = {
              estimateId: 'estimateId1',
              itemId: 'itemId1',
              proposedItemTypeChange: 'window',
            };

            testSubject.component.gridOptions.onRowUpdating(event as any);

            expect(testSubject.quantityTakeoffManagerFacade.updateItemType).toHaveBeenCalledWith(expectedUpdateItemTypeRequest);
          });
        });

        describe('onRowUpdated', () => {
          it('should call closeEditCell when itemType exists in e.data', () => {
            const e = { data: { itemType: 'window' } };
            
            testSubject.component.onRowUpdated(e);
            
            expect(testSubject.component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
          });

          it('should not call closeEditCell when itemType does not exist in e.data', () => {
            const e = { data: { anotherKey: null } };
            
            testSubject.component.gridOptions.onRowUpdated(<any>e);

            expect(testSubject.component.mepGrid.dxGrid.instance.closeEditCell).not.toHaveBeenCalled();
          });

          it('should call loadColumnOptions when updating the item type', () => {
            const e = { data: { itemType: 'window' } };
            
            testSubject.component.onRowUpdated(e);
            (testSubject.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next([]);
            
            expect(testSubject.component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
            expect(testSubject.quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalled();
            expect(testSubject.stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          });

          it('should delete annotations if present', () => {
            const e = { data: { itemType: 'window' } };
            
            testSubject.component.onRowUpdated(e);
            (testSubject.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(['1']);
            
            expect(testSubject.component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
            expect(testSubject.quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalled();
            expect(testSubject.stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['1']);
          });
        });

        describe('onCellPrepared', () => {
          it('should show loader if the item row is expanded', fakeAsync(() => {
            const beingLoadingSpy = jest.fn();
            const event = {
              rowType: 'data',
              row: { isExpanded: true, key: '1', data: { id: '1' } },
            } as CellPreparedEvent;
            (testSubject.component.mepGrid.dxGrid.instance.instance as jest.Mock)
            .mockReturnValueOnce({ beginCustomLoading: beingLoadingSpy } as any);

            testSubject.component.gridOptions.onCellPrepared(event);
            tick(2000);

            expect(beingLoadingSpy).toHaveBeenCalledTimes(1);
            expect(testSubject.component.loaderEnabled).toBeTruthy();
            expect(testSubject.component.ExpandedRowKeys).toEqual(['1']);
          }));
        });

        describe('onElementUpdated', () => {
          it('should reload the dataSource', () => {
            const mockEvent = 'id';

            testSubject.component.onElementUpdated(mockEvent);

            expect((testSubject.component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalledTimes(1);
          });
        });

        it('On selecting Takeoff Item Row, the selected row must be emitted', () => {
          const selectedTakeoffRowSpy = jest.spyOn(testSubject.component.selectedTakeoffRow, 'emit');
          const row = {
            id: '1',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
            parentId: null,
          } as QuantityTakeoffItem;

          (testSubject.quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(testSubject.component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(row);
        });

        it('if a takeoff Element is selected, its parent must be fetched and emitted', () => {
          const selectedTakeoffRowSpy = jest.spyOn(testSubject.component.selectedTakeoffRow, 'emit');
          const parentRow = {
            id: 'parentId',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
          } as QuantityTakeoffItem;
          const row = {
            id: '1',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
            parentId: 'parentId',
          } as QuantityTakeoffItem;

          jest.spyOn(testSubject.component.takeoffItems, 'items').mockReturnValueOnce([parentRow]);

          (testSubject.quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(testSubject.component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(parentRow);
        });

        describe('addTakeoffElementButton', () => {
          it('should emit when add takeoff element button clicked', () => {
            const spy = jest.spyOn(testSubject.component.addTakeoff, 'emit');
            const selectedTakeoffIdSpy = jest.spyOn(testSubject.component.selectedTakeoffId, 'emit');

            testSubject.component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton').itemClicked({});

            expect(spy).toHaveBeenCalledWith({ isTakeoffElementButtonClick: true });
            expect(selectedTakeoffIdSpy).toHaveBeenCalled();
          });

          it('should be disabled if no rows are selected', () => {
            testSubject.component.isRowSelected = true;
            let buttonIsDisabled = false;
            const item = testSubject.component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            testSubject.component.gridOptions.onSelectionChanged(<any>{ currentDeselectedRowKeys: [], selectedRowsData: [] });

            expect(buttonIsDisabled).toBeTruthy();
          });
        });

        describe('deSelecting the rows', () => {
          it('should not clear the Takeoff Item selection if the user has clicked Takeoff Item itself', () => {
            const row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
              parentId: null,
            };

            (testSubject.quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(testSubject.component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(0);
          });

          it('should clear the Takeoff Item selection if the user has clicked Takeoff Element', () => {
            const row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
              parentId: '2',
            };

            (testSubject.quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(testSubject.component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
          });
        });

        describe('validGridStateUpdate', () => {
          it('should return false if isRowSelected is true', () => {
            testSubject.component.isRowSelected = true;

            expect(testSubject.component.validGridStateUpdate()).toBeFalsy();
            expect(testSubject.component.isRowSelected).toBeFalsy();
          });

          it('should return false if elementRowSelected is true', () => {
            testSubject.component.elementRowSelected = true;

            expect(testSubject.component.validGridStateUpdate()).toBeFalsy();
            expect(testSubject.component.elementRowSelected).toBeFalsy();
          });
        });

        describe('on grid horizontal Scroll', () => {
          it('should update scrollLeft on scroll', fakeAsync(() => {
            const mockScrollable = {
              scrollLeft: jest.fn(() => 100),
              on: (eventName: string, callback: () => void) => {
                if (eventName === 'scroll') {
                  callback();
                }
              },
            };
            const mockEvent = {
              component: {
                element() {
                  return {};
                },
                totalCount() {
                  return 0;
                },
                getScrollable: () => mockScrollable,
              },
            };

            testSubject.component.gridOptions.onContentReady(mockEvent as any);
            tick();

            expect(testSubject.component.scrollLeft).toBe(100);
          }));
        });

        // pure coverage test
        describe('onContentReady ', () => {
          it('should make a call to updatedCurrentGridStateInfo', fakeAsync(() => {
            const updatedCurrentGridStateInfoSpy = jest.spyOn(testSubject.component as any, 'updatedCurrentGridStateInfo');
            const addNoDataTextSpy = jest.spyOn(testSubject.component as any, 'addNoDataText').mockImplementation(() => {});
            testSubject.component.ExpandedRowKeys = ['123'];
            testSubject.component[`isColumnFilterActive`] = true;
            const mockScrollable = {
              scrollLeft: jest.fn(() => 100),
              on: (eventName: string, callback: () => void) => {},
            };
            const mockEvent = {
              component: {
                getScrollable: () => mockScrollable,
              },
            };

            testSubject.component.gridOptions.onContentReady(mockEvent as any);
            tick();

            expect(updatedCurrentGridStateInfoSpy).toHaveBeenCalled();
            expect(addNoDataTextSpy).toHaveBeenCalled();
          }));
        });

        describe('downloadTakeoffItems', () => {
          it('should download the takeoff data', fakeAsync(() => {
            const saveAsSpy = jest.fn();
            testSubject.component.fileSaver.saveAs = saveAsSpy;
            const exportDataGridSpy = jest
              .spyOn(testSubject.component.excelExporter, 'exportDataGrid')
              .mockReturnValue(Promise.resolve(true));

            testSubject.component.downloadTakeoffItems();
            flush();

            expect(exportDataGridSpy).toHaveBeenCalledTimes(1);
            expect(exportDataGridSpy).toHaveBeenCalledWith(
              expect.objectContaining({
                component: testSubject.component.mepGrid.dxGrid.instance,
                selectedRowsOnly: false,
              })
            );
            expect(saveAsSpy).toHaveBeenCalledTimes(1);
          }));
        });

        describe('Download Takeoff Data', () => {
          it('should disable download takeoff data button if there are no takeoff items', () => {
            let buttonIsDisabled = false;
            const item = testSubject.component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
            testSubject.component[`isTakeoffItemsAvailable`].next(false);
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            expect(buttonIsDisabled).toBeTruthy();
          });

          it('should not disable download takeoff data button if there are takeoff items', () => {
            let buttonIsDisabled = true;
            const item = testSubject.component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
            testSubject.component[`isTakeoffItemsAvailable`].next(true);
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            expect(buttonIsDisabled).toBeFalsy();
          });

          it('should call downloadTakeoffItems when download button clicked', () => {
            let spyDownloadTakeoffItems = jest.spyOn(testSubject.component, 'downloadTakeoffItems');
            spyDownloadTakeoffItems.mockResolvedValueOnce({} as never);

            testSubject.component.gridOptions.toolbarOptions.items
              .find((x) => x.id === 'downloadTakeoffDataButton')
              .itemClicked({});

            expect(spyDownloadTakeoffItems).toHaveBeenCalled();
          });
        });

        describe('customizeExcelCell', () => {
          const updatedValue = 'Updated';
          beforeEach(() => {
            (testSubject.gridConfig.getCustomCellDisplayValue as jest.Mock).mockReturnValueOnce(updatedValue);
          });
          describe('- on gridCell rowType - ', () => {
            it('should not modify excelCell value if rowType is not data', () => {
              const mockGridCell = {
                rowType: 'header',
              };
              const mockOptions = {
                gridCell: mockGridCell,
                excelCell: {
                  value: 'Initial Value',
                },
              };

              testSubject.component.customizeExcelCell(mockOptions);

              expect(mockOptions.excelCell.value).toBe('Initial Value');
            });

            describe('- on gridCell rowType - data', () => {
              describe('- on column.dataField - ', () => {
                it('should not modify excelCell value if column.dataField is neither itemType nor jobModelID', () => {
                  const mockGridCell = {
                    rowType: 'data',
                    column: {
                      dataField: 'itemDescription',
                    },
                  };
                  const mockOptions = {
                    gridCell: mockGridCell,
                    excelCell: {
                      value: 'M_RPC Beetle',
                    },
                  };

                  testSubject.component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe('M_RPC Beetle');
                });

                it('should modify excelCell value if column.dataField is itemType', () => {
                  const mockGridCell = {
                    rowType: 'data',
                    column: {
                      dataField: 'itemType',
                    },
                    value: 'objectType',
                  };
                  const mockOptions = {
                    gridCell: mockGridCell,
                    excelCell: {
                      value: 'objectType',
                    },
                  };

                  testSubject.component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe(updatedValue);
                });

                it('should modify excelCell value if column.dataField is jobModelId', () => {
                  const mockGridCell = {
                    rowType: 'data',
                    column: {
                      dataField: 'jobModelId',
                    },
                    value: 'objectType',
                  };
                  const mockOptions = {
                    gridCell: mockGridCell,
                    excelCell: {
                      value: 'objectType',
                    },
                  };

                  testSubject.component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe(updatedValue);
                });
              });
            });
          });
        });

        it('should emit the selected element takeoff id when the cell is selected in element grid', () => {
          let selectedTakeoffIdSpy = jest.spyOn(testSubject.component.selectedTakeoffId, 'emit');

          testSubject.component.selectedElementTakeoffId('1');

          expect(selectedTakeoffIdSpy).toHaveBeenCalledWith('1');
        });

        it('should reload the dataSource when the quantity is restored', () => {
          (testSubject.quantityTakeoffManagerFacade.isQuantityRestored$ as Subject<boolean>).next(true);

          expect((testSubject.component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalled();
        });

        it('should not reload the dataSource when the quantity is not restored', () => {
          (testSubject.quantityTakeoffManagerFacade.isQuantityRestored$ as Subject<boolean>).next(undefined);

          expect((testSubject.component.mepGrid.dxGrid.dataSource as DataSource).reload).not.toHaveBeenCalled();
        });

        it('should include id , estimateId and jobModelId in selector of dataSource and reload the dataSource on columns Change', () => {
          const visibleColumnsList = [
            { id: 'itemDescription', text: 'Item Description' },
            { id: 'itemType', text: 'Item Type' },
            { id: 'count', text: 'count' },
          ];
          const dataSource = new DataSource({ load: () => Promise.resolve([]) });
          testSubject.component.mepGrid.dxGrid = <any>{
            instance: <any>{
              getVisibleColumns: jest.fn(() => [
                { id: 'itemDescription', text: 'Item Description' },
                { id: 'itemType', text: 'Item Type' },
                { id: 'documentName', text: 'Document Name' },
              ]),
            },
          };
          testSubject.component.mepGrid.dxGrid.dataSource = dataSource;
          const reloadDataSourceSpy = jest.spyOn(dataSource, 'reload');

          testSubject.component[`visibleColumnsListChange$`].next(visibleColumnsList);

          expect(testSubject.component.mepGrid.dxGrid.dataSource.loadOptions().select).toEqual([
            'id',
            'estimateId',
            'jobModelId',
            'itemDescription',
            'itemType',
            'count',
          ]);
          expect(reloadDataSourceSpy).toHaveBeenCalledTimes(1);
        });

        it('should not load the column options when the takeoff item is committed with existing item type', () => {
          testSubject.component[`gridConfig`].jobItemTypes = [QuantityTakeoffItemType.window];
          const takeoffItem = {
            id: '1',
            itemDescription: 'item',
            itemType: QuantityTakeoffItemType.window,
            origin: OriginType.manual,
            estimateId: '1',
          } as QuantityTakeoffItem;
          (testSubject.quantityTakeoffManagerFacade.loadColumnOptions as jest.Mock).mockClear();

          (testSubject.quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
            payload: takeoffItem,
            type: 'quantityTakeoffCommitted',
          });

          expect(testSubject.quantityTakeoffManagerFacade.loadColumnOptions).not.toHaveBeenCalled();
        });

        it('should load the column options when new takeoff item is committed with item type not present in the existing items', () => {
          testSubject.component[`gridConfig`].jobItemTypes = [QuantityTakeoffItemType.window];
          const takeoffItem = {
            id: '1',
            itemDescription: 'item',
            itemType: QuantityTakeoffItemType.other,
            origin: OriginType.manual,
            estimateId: '1',
          } as QuantityTakeoffItem;
          (testSubject.quantityTakeoffManagerFacade.loadColumnOptions as jest.Mock).mockClear();

          (testSubject.quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
            payload: takeoffItem,
            type: 'quantityTakeoffCommitted',
          });

          expect(testSubject.quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalled();
        });

        it('should end custom loading when takeoff manager is loaded', () => {
          const endLoadingSpy = jest.fn();
          (testSubject.component.mepGrid.dxGrid.instance.instance as jest.Mock)
            .mockReturnValueOnce({ endCustomLoading: endLoadingSpy });
          testSubject.component.isColumnOptionsChangesPending = false;
          testSubject.component.loaderEnabled = true;

          (testSubject.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(testSubject.component.loaderEnabled).toBeFalse();
        });

        // pure coverage test
        describe('ngOnDestroy', () => {
          it('should call the trigger to unsubscribe subscriptions', () => {
            const spy = jest.spyOn(testSubject.component[`unsubscribe$`], 'next');

            testSubject.component.ngOnDestroy();

            expect(spy).toHaveBeenCalled();
          });
        });

        describe('updatedCurrentGridStateInfo', () => {
          it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined', () => {
            testSubject.component.isRowSelected = false;
            testSubject.component.elementRowSelected = false;
            (testSubject.component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce(undefined);
            const gridState = {
              columns: [
                {
                  visibleIndex: 2,
                  dataField: 'itemType',
                  name: 'itemType',
                  dataType: 'string',
                  visible: true,
                  fixed: true,
                  visibleWidth: undefined,
                },
              ],
              filterValue: null,
              pageIndex: 0,
              pageSize: 50,
              searchText: '',
            };
            testSubject.component.currentGridStateInfo = gridState;
  
            testSubject.component[`updatedCurrentGridStateInfo`]();
  
            expect(testSubject.component.currentGridStateInfo).toEqual(gridState);
          });
  
          it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined', () => {
            testSubject.component.isRowSelected = false;
            testSubject.component.elementRowSelected = false;
            (testSubject.component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce(300);
            const gridState = {
              columns: [
                {
                  visibleIndex: 2,
                  dataField: 'itemType',
                  name: 'itemType',
                  dataType: 'string',
                  visible: true,
                  fixed: true,
                  visibleWidth: undefined,
                },
              ],
              filterValue: null,
              pageIndex: 0,
              pageSize: 50,
              searchText: '',
            };
            testSubject.component.currentGridStateInfo = gridState;
            const expectedGridState = {
              ...gridState,
              columns: gridState.columns.map(x => ({ ...x, visibleWidth: 300  }))
            };
  
            testSubject.component[`updatedCurrentGridStateInfo`]();
  
            expect(testSubject.component.currentGridStateInfo).toEqual(expectedGridState);
          });
        });

        describe('onApplyChanges', () => {
          it('should apply the hidden and visible columns settings on Apply changes', async () => {
            const spy = jest.spyOn(testSubject.component[`visibleColumnsListChange$`], 'next');
            (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            testSubject.component.hiddenColumnsList = undefined;

            const applyChangesEvent = { visibleList: [{ id: 'itemDescription', text: 'Item Description' }] };
            testSubject.component.onApplyChanges(applyChangesEvent);

            expect(testSubject.component.updatedVisibleColumnsList).toEqual(applyChangesEvent.visibleList);
            expect(testSubject.component.isColumnOptionsChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(applyChangesEvent.visibleList);
          });

          it('should not apply the hidden and visible columns settings on Apply changes, if the setting is the same', async () => {
            const spy = jest.spyOn(testSubject.component[`visibleColumnsListChange$`], 'next');
            const visibleList = [{ id: 'itemDescription', text: 'Item Description' }];
            (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock)
              .mockReturnValueOnce(visibleList.map(x => ({ name: x.id, type: '1' })));

            const applyChangesEvent = { visibleList };
            testSubject.component.onApplyChanges(applyChangesEvent);

            expect(testSubject.component.isColumnOptionsChangesPending).toBeFalsy();
            expect(spy).not.toHaveBeenCalled();
          });
        });

        describe('handleColumnVisibilityAndOrder', () => {
          it('should set the visibility and order based on the new visible columns', () => {
            const visibleListColumn = ['itemDescription'];
            (testSubject.gridConfig.getAllApplicableColumns).mockReturnValueOnce(visibleListColumn);
            (testSubject.component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock)
              .mockReturnValueOnce([{ name: 'itemDescription' }]);
            const columnOptionsSpy = testSubject.component.mepGrid.dxGrid.instance.columnOption as jest.Mock;

            testSubject.component[`handleColumnVisibilityAndOrder`](visibleListColumn);

            expect(columnOptionsSpy).toHaveBeenCalledWith('itemDescription', 'visible', true);
            expect(columnOptionsSpy).toHaveBeenCalledWith('itemDescription', 'visibleIndex', 1);
          });
        });
      });
    });
  });
});

function getBareMinimumGridConfig(): TakeoffItemGridConfig {
  return {
    quantityTakeoffItemDetailColumns: [],
    columnsToShow: [],
    options: {
      columns: [],
      paging: { },
      editing: { },
      sorting: { },
      selection: { },
      stateStoring: { },
      toolbarOptions: { }
    } as MEPGridOptions
  } as TakeoffItemGridConfig
}
