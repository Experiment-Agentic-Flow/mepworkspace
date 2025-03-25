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
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import DataSource from 'devextreme/data/data_source';
import { MEPColumnOptions, MEPGridComponent, MEPGridOptions, MEPTemplateDirective, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { CommonModule } from '@angular/common';

jest.mock('jquery', () => {
  return {
    __esModule: true,
    $: jest.fn(),
    default: jest.fn()
  };
});

let component: TakeoffItemGridComponent;
let gridConfig: jest.Mocked<Partial<TakeoffItemGridConfig>>;
let translocoService: jest.Mocked<Partial<TranslocoService>>;
let quantityTakeoffManagerFacade: jest.Mocked<Partial<QuantityTakeoffManagerFacade>>;
let stateService: jest.Mocked<Partial<StateService>>;
let quantityTakeoffFacade: jest.Mocked<Partial<QuantityTakeoffFacade>>;
let toastService: jest.Mocked<Partial<MepToastService>>;
let dialogService: jest.Mocked<Partial<MepDialogService>>;
let sessionStorage: jest.Mocked<Partial<SessionStorageService>>;
let mepGridViewsApiService: jest.Mocked<Partial<MepGridViewsApi>>;
let estimatesApi: jest.Mocked<Partial<EstimatesApi>>;
let changeDetectorRef: jest.Mocked<Partial<ChangeDetectorRef>>;

describe(TakeoffItemGridComponent.name, () => {
  beforeEach(async () => {
    gridConfig = {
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
    translocoService = { translate: jest.fn() };
    quantityTakeoffManagerFacade = {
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
    stateService = {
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
    quantityTakeoffFacade = {
      quantityTakeoffCommitted$: new Subject<{ payload: QuantityTakeoffItem; type: string }>()
    };
    toastService = {
      success: jest.fn(),
      error: jest.fn()
    };
    dialogService = {
      customDialog: jest.fn()
    };
    sessionStorage = {
      set: jest.fn()
    };
    mepGridViewsApiService = {
      setDefaultView: jest.fn()
    };
    estimatesApi = { selectedEstimate$: new Subject<Estimate>() };
    changeDetectorRef = { detectChanges: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [ CommonModule ],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent), MockDirective(MEPTemplateDirective)],
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: QuantityTakeoffFacade, useFactory: () => quantityTakeoffFacade },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacade },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: MepDialogService, useValue: dialogService },
        { provide: SessionStorageService, useValue: sessionStorage },
        { provide: TranslocoService, useValue: translocoService },
        { provide: MepGridViewsApi, useValue: mepGridViewsApiService },
        { provide: MepToastService, useValue: toastService },
        { provide: ChangeDetectorRef, useValue: changeDetectorRef },
        { provide: TakeoffItemGridConfig, useValue: gridConfig }
      ],
    }).compileComponents();

    component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('ngOnInit', () => {
    it('should set grid edited to false', () => {
      component.ngOnInit();

      expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(false);
    });

    describe('runInitialization', () => {
      const estimate = { id: 'Estimate' } as Estimate;
      const columnOptions = { } as ColumnOptions;
      const dataSource = {
        reload: jest.fn() as any,
        items: jest.fn().mockImplementation(() => []) as any
      } as DataSource;
      beforeEach(() => {
        estimatesApi.selectedEstimate$ = of(estimate);
        quantityTakeoffManagerFacade.columnOptions$ = of(columnOptions);
        gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
        gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
        component[`gridConfig`] = {
          ...component[`gridConfig`],
          ...getBareMinimumGridConfig() as any
        };
      });

      it('should trigger a call to load column options', async () => {
        await component[`runInitialization`]();

        expect(quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalledWith(estimate.id);
      });

      it('should make a call to initialize grid configuration', async () => {
        await component[`runInitialization`]();

        expect(gridConfig.initializeConfigurations).toHaveBeenCalledWith(estimate, columnOptions);
      });

      it('should make a call to configure data source for the grid', async () => {
        await component[`runInitialization`]();

        expect(gridConfig.getDataSourceConfiguration).toHaveBeenCalledWith(estimate.id);
      });

      it('should setup the grid options', async () => {
        await component[`runInitialization`]();

        expect(component.gridOptions).toEqual(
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
          component[`gridConfig`].quantityTakeoffItemDetailColumns = columnsAlwaysToShow;
          component[`gridConfig`].options.columns = columnOptions;
        });

        describe('when columns to show is blank', () => {
          beforeEach(() => {
            component[`gridConfig`].columnsToShow = [];
          });

          it('should set visible to only the columns that are always intended to be shown', async () => {
            await component[`runInitialization`]();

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

            expect(component.defaultView).toEqual(
              expect.objectContaining(expectedDefaultView)
            );
            expect(mepGridViewsApiService.setDefaultView).toHaveBeenCalledWith(
              expect.objectContaining(expectedDefaultView)
            );
          });
        });

        describe('when columns to show is NOT blank', () => {
          beforeEach(() => {
            component[`gridConfig`].columnsToShow = additionalColumnsToShow;
          });

          it('should set visible to all the columns', async () => {
            await component[`runInitialization`]();

            const expectedDefaultView = {
              id: 'QUANTITY_TAKEOFF_DEFAULT_VIEW',
              isDefaultView: true,
              gridConfig: {
                columns: columnOptions.map((x, i) => ({ ...x, visible: true, visibleIndex: i+1 })),
              }
            } as View

            expect(component.defaultView).toEqual(
              expect.objectContaining(expectedDefaultView)
            );
            expect(mepGridViewsApiService.setDefaultView).toHaveBeenCalledWith(
              expect.objectContaining(expectedDefaultView)
            );
          });
        });
      });

      describe('Other tests', () => {
        beforeEach(async () => {
          await component[`runInitialization`]();
          
        component.mepGrid = {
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

        describe('onSelectionChanged', () => {
          it('should updated the selected row data on change', () => {
            const spy = jest.spyOn(component as any, `onSelectionChanged`);
            component.isRowSelected = true;
            let row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
            };
  
            component.gridOptions.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [row] } as any);
  
            // this is just to test that the method being assigned is the component method
            expect(spy).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.rowSelected).toHaveBeenCalledWith(row);
          });
        });
  
        describe('itemClicked', () => {
          it('should emit when add takeoff button clicked', () => {
            let spy = jest.spyOn(component.addTakeoff, 'emit');
            let selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');
  
            component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffButton').itemClicked({});
  
            expect(spy).toHaveBeenCalled();
            expect(selectedTakeoffIdSpy).toHaveBeenCalled();
          });
        });
  
        it('should set up columns by job item type when takeoff manager is loaded for the first time', (done) => {
          component.isColumnOptionsChangesPending = false;
          component.loaderEnabled = false;
          component.selectedView = { id: 'default', name: 'Default', isDefaultView: true };
  
          quantityTakeoffManagerFacade.isTakeoffManagerLoaded$.pipe(take(1)).subscribe(() => {
            expect(quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded).toHaveBeenCalled();
            expect(component.hasQuantityTakeoffIds).toBeFalsy();
            expect(component.isGridLoaded).toBeTruthy();
            done();
          });
  
          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);
        });

        it('should select the row item when the store is updated', (done) => {
          const row = { id: '1' } as QuantityTakeoffItem;
          
          quantityTakeoffManagerFacade.selectedRowItem$.pipe(take(1)).subscribe(() => {
            expect(component.selectedRow).toEqual(row);
            done();
          });

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);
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
            translocoService.translate.mockImplementation((param) => param);
            dialogService.customDialog.mockReturnValue(dialogResult);
            component.takeoffItems = {
              items: jest.fn(),
            } as unknown as DataSource;
            component.isOnlyRemainingElement = false;
          });
        
          it('should show dialog with the message for takeoff item if item is being deleted', () => {
            selectedRow.parentId = null;
            component.selectedRow = selectedRow;
        
            component.deleteTakeoffItem();
        
            expect(dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffMessage'
            });
          });
        
          it('should show dialog with the message for takeoff element if element is being deleted', () => {
            selectedRow.parentId = 'parent';
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = false;
        
            component.deleteTakeoffItem();
        
            expect(dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffElementMessage'
            });
          });
        
          it('should show dialog with the correct message for deleting the last element of a parent', () => {
            selectedRow.parentId = 'parent';
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = true;
        
            component.takeoffItems.items = jest.fn().mockReturnValue([
              { id: '123456', parentId: 'parent' },
            ]);
        
            component.deleteTakeoffItem();
        
            expect(dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions, 
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffLastElementMessage',
            });
          });
        
          it('should delete the item if confirmation is provided from the dialog', (done) => {
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = false; // Ensure this is set correctly
            component.deleteTakeoffItem();
        
            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem)
                .toHaveBeenCalledWith(selectedRow.id); // Assert only the id is passed
              done();
            });
        
            dialogResult.afterClosed$.next(true);
          });
        
          it('should NOT delete the item if delete is canceled on confirmation prompt', (done) => {
            component.selectedRow = selectedRow;
            component.deleteTakeoffItem();
        
            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem)
                .not.toHaveBeenCalled();
              done();
            });
        
            dialogResult.afterClosed$.next(false);
          });
        
          it('should be triggered from toolbar item click', () => {
            const deleteMethodSpy = jest.spyOn(component, 'deleteTakeoffItem');
            selectedRow.parentId = null;
            component.selectedRow = selectedRow;
            const item = component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'  
            );
        
            item.itemClicked({});
        
            expect(deleteMethodSpy).toHaveBeenCalled();
          });
        });
        describe('deleteButton', () => {
          it('should be disabled if no rows are selected', (done) => {
            component[`selectedRows`].next([]);

            const item = component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'
            );
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeTrue();
              done();
            });
          });

          it('should enable if grid row selected', (done) => {
            component[`selectedRows`].next([{ id: '1' } as QuantityTakeoffItem]);

            const item = component.gridOptions.toolbarOptions.items.find(
              (x) => x.id === 'deleteItemButton'
            );
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeFalse();
              done();
            });
          });
        });

        it('should delete annotation group when deleted takeoff item has annotation', () => {
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(['item1', 'item2']);

          expect(component.hasQuantityTakeoffIds).toBeTrue();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['item1', 'item2']);
        });

        it('should delete annotation group and show success toast when deleted takeoff item has no annotation', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next([]);
          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(false);
          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

          expect(component.hasQuantityTakeoffIds).toBeFalsy();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
        });

        it('should show success toast when annotation group deleted successfully', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.hasQuantityTakeoffIds = true;
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeleted$ as Subject<boolean>).next(true);

          expect(
            quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted
          ).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
        });

        it('should show error toast when annotation group deletion has failed', () => {
          const errorMessage = 'error';
          translocoService.translate.mockReturnValueOnce(errorMessage);
          component.hasQuantityTakeoffIds = true;
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeletionFailed$ as Subject<boolean>).next(true);

          expect(
            quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted
          ).toHaveBeenCalled();
          expect(toastService.error).toHaveBeenCalledWith(errorMessage);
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
          let spy = jest.spyOn(component.viewHiddenColumnInfo, 'emit');

          (stateService.selectedView$ as Subject<View>).next(view);

          expect(component.selectedView).toBe(view);
          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(view.gridConfig);
          expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: undefined });
          expect(sessionStorage.set).toHaveBeenCalledWith(USER_SELECTED_VIEW, 'view-name');
        });

        it('should show toastbar on update success based on the flag from state service', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.selectedView = { isDefaultView: false } as View

          (stateService.isGridViewUpdated$ as Subject<boolean>).next(true);

          expect(toastService.success).toHaveBeenCalledWith(successMessage);
          expect(stateService.setIsGridUpdated).toHaveBeenCalledWith(false);
        });

        it('On Cell click it should select the annotation that is linked', () => {
          let emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.onCellClick({
            column: { name: 'count' },
            data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
          } as any);

          expect(emitterSpy).toHaveBeenCalledWith('1');
        });

        it('On Cell click it should emit clearSelectedAnnotation, if the select filed does not have annotation linked', () => {
          let emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');
          component[`gridConfig`].clearSelectedAnnotation = 'abc';

          component.onCellClick({
            column: { name: 'width' },
            data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
          } as any);

          expect(emitterSpy).toHaveBeenCalledWith('abc');
        });

        it('should get Application Settings Group if exists', () => {
          (stateService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(true);

          expect(stateService.getAllMepGridViews).toHaveBeenCalled();
        });

        it('should set default view as selected view if there are NO application settings available', () => {
          (stateService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(false);

          expect(stateService.setSelectedView).toHaveBeenCalledWith(component.defaultView);
        });

        it('should set isGridEdited flag accordingly on facade flag change', () => {
          (quantityTakeoffManagerFacade.isGridEdited$ as Subject<boolean>).next(true);
          expect(component.isGridEdited).toBeTruthy();

          (quantityTakeoffManagerFacade.isGridEdited$ as Subject<boolean>).next(false);
          expect(component.isGridEdited).toBeFalsy();
        });

        it('should set the current grid state on custom view save', () => {
          (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ });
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

          component.gridOptions.stateStoring.customSave(gridState);

          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(gridState);
          expect(component.currentGridStateInfo).toEqual(gridState);
        });

        it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined on state storing customSave', () => {
          (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ });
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

          component.gridOptions.stateStoring.customSave(gridState);

          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(gridState);
          expect(component.currentGridStateInfo).toEqual(gridState);
        });

        it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined on state storing customSave', () => {
          (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ visibleWidth: 300 });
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

          component.gridOptions.stateStoring.customSave(gridState);

          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(expectedGridState);
          expect(component.currentGridStateInfo).toEqual(expectedGridState);
        });

        describe('onOptionChanged', () => {
          describe('on Editing Grid ', () => {
            beforeEach(() => {
              component.isGridLoaded = true;
              component.isGridEdited = false;
            });
  
            it('should not show edited tag on unwanted mouse and edit events', () => {
              component.gridOptions.onOptionChanged({ fullName: 'hoveredElement'} as any);
              expect(component.isGridEdited).toBeFalse();
  
              component.gridOptions.onOptionChanged({ fullName: 'paging.pageIndex'} as any);
              expect(component.isGridEdited).toBeFalsy();
            });
  
            it('should show edited tag on column width change', async () => {
              (gridConfig.validateGridEditEvent as jest.Mock).mockReturnValueOnce(true);
              const optionChangedArgs = <any>{
                fullName: 'columns[0].width',
                value: 100,
                previousValue: 10,
              };
              
              component.gridOptions.onOptionChanged(optionChangedArgs);
  
              expect(component.isGridEdited).toBeTruthy();
            });
          });

          it('should set the isColumnFilterActive flag to true if column filter is applied', () => {
            component.isGridLoaded = false;
            component[`isColumnFilterActive`] = false
            const event = { fullName: 'columns[1].filterValue', value: 'not null' };

            component[`onOptionChanged`](event);

            expect(component[`isColumnFilterActive`]).toBeTrue();
          });

          it('should make a call to set the visible column list if the order is changed', () => {
            const getVisibleColumnsListSpy = jest.spyOn(component as any, 'getVisibleColumnsList');
            component.isGridLoaded = false;
            const event = { fullName: 'columns[1].visibleIndex' };

            component[`onOptionChanged`](event);

            expect(getVisibleColumnsListSpy).toHaveBeenCalled();
          });
        })

        it('should save the current grid state on save changes', () => {
          component.isGridEdited = true;
          component.currentGridStateInfo = { columns: [] };
          component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
          component.hiddenColumnsList = [{ id: 'origin', text: 'Origin' }];

          component.saveCurrentGridState();

          expect(stateService.updateMepGridView).toHaveBeenCalledWith(component.selectedView.id, 'Value', {
            gridConfig: { columns: [] },
            hiddenColumnsInfo: ['origin'],
          });
          expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(false);
        });

        describe('Column Options', () => {
          it('should have column options on toolbar items', () => {
            expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'columnOptions')).toBeDefined();
          });

          it('should apply the hidden and visible columns settings on Apply changes', async () => {
            const spy = jest.spyOn(component[`visibleColumnsListChange$`], 'next');
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            component.hiddenColumnsList = undefined;

            const applyChangesEvent = { visibleList: [{ id: 'itemDescription', text: 'Item Description' }] };
            component.onApplyChanges(applyChangesEvent);

            expect(component.updatedVisibleColumnsList).toEqual(applyChangesEvent.visibleList);
            expect(component.isColumnOptionsChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(applyChangesEvent.visibleList)
          });

          it('should set up column options changes when takeoff manager is loaded with the data', () => {
            let spy = jest.spyOn(component.viewHiddenColumnInfo, 'emit');
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            jest.spyOn(component, 'getCurrentApplicableVisibleColumns').mockReturnValueOnce([
              { name: 'itemDescription', caption: 'Item Description' },
              { name: 'propertyName,pset', caption: 'propertyName,pset' },
            ]);
            component.selectedView = { id: 'default', name: 'Default' };
            component.isColumnOptionsChangesPending = true;
            component.updatedVisibleColumnsList = [
              { id: 'itemDescription', text: 'Item Description' },
              { id: 'Family_type,pset', text: 'Family_type,pset' },
            ];
            
            (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

            expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(true);
            expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: [] });
            expect(component.isColumnOptionsChangesPending).toBeFalsy();
            expect(component.mepGrid.dxGrid.instance.addColumn).toHaveBeenCalledTimes(1);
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
          (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce(visibleColumns);
          (component[`gridConfig`].getAllApplicableColumns as jest.Mock).mockReturnValueOnce(columns.map(x => x.name));
          component.gridOptions.columns = columns as any;

          component.updateVisibleAndHiddenList();

          expect(component.visibleColumnsList).toEqual(
            visibleColumns.map((x) => ({
              id: x.name,
              text: x.caption,
            }))
          );
          expect(component.hiddenColumnsList).toEqual([
            { id: 'count', text: 'count' }
          ]);
        });

        it('should correctly map text and id properties for visible columns and hidden columns', () => {
          const columns = [
            { name: 'itemDescription', caption: 'Item Description', type: '' },
            { name: 'length', caption: 'Length (ft)', type: '' },
            { name: 'property (1),prop', caption: 'property (1)', type: '' },
            { name: 'property (2),prop', caption: 'property (2)', type: '' },
            { name: 'itemType', caption: 'Item Type', type: '' },
          ];
          const visibleColumns = columns.slice(0, 3);
          (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce(visibleColumns);
          (component[`gridConfig`].getAllApplicableColumns as jest.Mock).mockReturnValueOnce(columns.map(x => x.name));
          component.gridOptions.columns = columns as any;

          component.updateVisibleAndHiddenList();

          expect(component.visibleColumnsList).toEqual([
            { id: 'itemDescription', text: 'Item Description' },
            { id: 'length', text: 'Length' },
            { id: 'property (1),prop', text: 'property (1),prop' },
          ]);
          expect(component.hiddenColumnsList).toEqual([
            { id: 'itemType', text: 'Item Type' },
            { id: 'property (2),prop', text: 'property (2),prop' },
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

            component.gridOptions.onRowUpdating(event as any);

            expect(quantityTakeoffManagerFacade.updateItemType).toHaveBeenCalledWith(expectedUpdateItemTypeRequest);
          });
        });

        describe('onRowUpdated', () => {
          it('should call closeEditCell when itemType exists in e.data', () => {
            const e = { data: { itemType: 'window' } };
            
            component.onRowUpdated(e);
            
            expect(component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
          });

          it('should not call closeEditCell when itemType does not exist in e.data', () => {
            const e = { data: { anotherKey: null } };
            
            component.gridOptions.onRowUpdated(<any>e);

            expect(component.mepGrid.dxGrid.instance.closeEditCell).not.toHaveBeenCalled();
          });

          it('should call loadColumnOptions when updating the item type', () => {
            const e = { data: { itemType: 'window' } };
            
            component.onRowUpdated(e);
            (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next([]);
            
            expect(component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalled();
            expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          });

          it('should delete annotations if present', () => {
            const e = { data: { itemType: 'window' } };
            
            component.onRowUpdated(e);
            (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(['1']);
            
            expect(component.mepGrid.dxGrid.instance.closeEditCell).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalled();
            expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['1']);
          });
        });

        describe('onCellPrepared', () => {
          it('should show loader if the item row is expanded', fakeAsync(() => {
            const beingLoadingSpy = jest.fn();
            const event = {
              rowType: 'data',
              row: { isExpanded: true, key: '1', data: { id: '1' } },
            } as CellPreparedEvent;
            (component.mepGrid.dxGrid.instance.instance as jest.Mock)
            .mockReturnValueOnce({ beginCustomLoading: beingLoadingSpy } as any);

            component.gridOptions.onCellPrepared(event);
            tick(2000);

            expect(beingLoadingSpy).toHaveBeenCalledTimes(1);
            expect(component.loaderEnabled).toBeTruthy();
            expect(component.ExpandedRowKeys).toEqual(['1']);
          }));
        });

        describe('onElementUpdated', () => {
          it('should reload the dataSource', () => {
            const mockEvent = 'id';

            component.onElementUpdated(mockEvent);

            expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalledTimes(1);
          });
        });

        it('On selecting Takeoff Item Row, the selected row must be emitted', () => {
          const selectedTakeoffRowSpy = jest.spyOn(component.selectedTakeoffRow, 'emit');
          const row = {
            id: '1',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
            parentId: null,
          } as QuantityTakeoffItem;

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(row);
        });

        it('if a takeoff Element is selected, its parent must be fetched and emitted', () => {
          const selectedTakeoffRowSpy = jest.spyOn(component.selectedTakeoffRow, 'emit');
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

          jest.spyOn(component.takeoffItems, 'items').mockReturnValueOnce([parentRow]);

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(parentRow);
        });

        describe('addTakeoffElementButton', () => {
          it('should emit when add takeoff element button clicked', () => {
            const spy = jest.spyOn(component.addTakeoff, 'emit');
            const selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

            component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton').itemClicked({});

            expect(spy).toHaveBeenCalledWith({ isTakeoffElementButtonClick: true });
            expect(selectedTakeoffIdSpy).toHaveBeenCalled();
          });

          it('should be disabled if no rows are selected', () => {
            component.isRowSelected = true;
            let buttonIsDisabled = false;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            component.gridOptions.onSelectionChanged(<any>{ currentDeselectedRowKeys: [], selectedRowsData: [] });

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

            (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(0);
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

            (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
          });
        });

        describe('validGridStateUpdate', () => {
          it('should return false if isRowSelected is true', () => {
            component.isRowSelected = true;

            expect(component.validGridStateUpdate()).toBeFalsy();
            expect(component.isRowSelected).toBeFalsy();
          });

          it('should return false if elementRowSelected is true', () => {
            component.elementRowSelected = true;

            expect(component.validGridStateUpdate()).toBeFalsy();
            expect(component.elementRowSelected).toBeFalsy();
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

            component.gridOptions.onContentReady(mockEvent as any);
            tick();

            expect(component.scrollLeft).toBe(100);
          }));
        });

        // pure coverage test
        describe('onContentReady ', () => {
          it('should make a call to updatedCurrentGridStateInfo', fakeAsync(() => {
            const updatedCurrentGridStateInfoSpy = jest.spyOn(component as any, 'updatedCurrentGridStateInfo');
            const addNoDataTextSpy = jest.spyOn(component as any, 'addNoDataText').mockImplementation(() => {});
            component.ExpandedRowKeys = ['123'];
            component[`isColumnFilterActive`] = true;
            const mockScrollable = {
              scrollLeft: jest.fn(() => 100),
              on: (eventName: string, callback: () => void) => {},
            };
            const mockEvent = {
              component: {
                getScrollable: () => mockScrollable,
              },
            };

            component.gridOptions.onContentReady(mockEvent as any);
            tick();

            expect(updatedCurrentGridStateInfoSpy).toHaveBeenCalled();
            expect(addNoDataTextSpy).toHaveBeenCalled();
          }));
        });

        describe('downloadTakeoffItems', () => {
          it('should download the takeoff data', fakeAsync(() => {
            const saveAsSpy = jest.fn();
            component.fileSaver.saveAs = saveAsSpy;
            const exportDataGridSpy = jest
              .spyOn(component.excelExporter, 'exportDataGrid')
              .mockReturnValue(Promise.resolve(true));

            component.downloadTakeoffItems();
            flush();

            expect(exportDataGridSpy).toHaveBeenCalledTimes(1);
            expect(exportDataGridSpy).toHaveBeenCalledWith(
              expect.objectContaining({
                component: component.mepGrid.dxGrid.instance,
                selectedRowsOnly: false,
              })
            );
            expect(saveAsSpy).toHaveBeenCalledTimes(1);
          }));
        });

        describe('Download Takeoff Data', () => {
          it('should disable download takeoff data button if there are no takeoff items', () => {
            let buttonIsDisabled = false;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
            component[`isTakeoffItemsAvailable`].next(false);
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            expect(buttonIsDisabled).toBeTruthy();
          });

          it('should not disable download takeoff data button if there are takeoff items', () => {
            let buttonIsDisabled = true;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
            component[`isTakeoffItemsAvailable`].next(true);
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            expect(buttonIsDisabled).toBeFalsy();
          });

          it('should call downloadTakeoffItems when download button clicked', () => {
            let spyDownloadTakeoffItems = jest.spyOn(component, 'downloadTakeoffItems');
            spyDownloadTakeoffItems.mockResolvedValueOnce({} as never);

            component.gridOptions.toolbarOptions.items
              .find((x) => x.id === 'downloadTakeoffDataButton')
              .itemClicked({});

            expect(spyDownloadTakeoffItems).toHaveBeenCalled();
          });
        });

        describe('customizeExcelCell', () => {
          const updatedValue = 'Updated';
          beforeEach(() => {
            (gridConfig.getCustomCellDisplayValue as jest.Mock).mockReturnValueOnce(updatedValue);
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

              component.customizeExcelCell(mockOptions);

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

                  component.customizeExcelCell(mockOptions);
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

                  component.customizeExcelCell(mockOptions);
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

                  component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe(updatedValue);
                });
              });
            });
          });
        });

        it('should emit the selected element takeoff id when the cell is selected in element grid', () => {
          let selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.selectedElementTakeoffId('1');

          expect(selectedTakeoffIdSpy).toHaveBeenCalledWith('1');
        });

        it('should reload the dataSource when the quantity is restored', () => {
          (quantityTakeoffManagerFacade.isQuantityRestored$ as Subject<boolean>).next(true);

          expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalled();
        });

        it('should not reload the dataSource when the quantity is not restored', () => {
          (quantityTakeoffManagerFacade.isQuantityRestored$ as Subject<boolean>).next(undefined);

          expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).not.toHaveBeenCalled();
        });

        it('should include id , estimateId and jobModelId in selector of dataSource and reload the dataSource on columns Change', () => {
          const visibleColumnsList = [
            { id: 'itemDescription', text: 'Item Description' },
            { id: 'itemType', text: 'Item Type' },
            { id: 'count', text: 'count' },
          ];
          const dataSource = new DataSource({ load: () => Promise.resolve([]) });
          component.mepGrid.dxGrid = <any>{
            instance: <any>{
              getVisibleColumns: jest.fn(() => [
                { id: 'itemDescription', text: 'Item Description' },
                { id: 'itemType', text: 'Item Type' },
                { id: 'documentName', text: 'Document Name' },
              ]),
            },
          };
          component.mepGrid.dxGrid.dataSource = dataSource;
          const reloadDataSourceSpy = jest.spyOn(dataSource, 'reload');

          component[`visibleColumnsListChange$`].next(visibleColumnsList);

          expect(component.mepGrid.dxGrid.dataSource.loadOptions().select).toEqual([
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
          component[`gridConfig`].jobItemTypes = [QuantityTakeoffItemType.window];
          const takeoffItem = {
            id: '1',
            itemDescription: 'item',
            itemType: QuantityTakeoffItemType.window,
            origin: OriginType.manual,
            estimateId: '1',
          } as QuantityTakeoffItem;
          (quantityTakeoffManagerFacade.loadColumnOptions as jest.Mock).mockClear();

          (quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
            payload: takeoffItem,
            type: 'quantityTakeoffCommitted',
          });

          expect(quantityTakeoffManagerFacade.loadColumnOptions).not.toHaveBeenCalled();
        });

        it('should load the column options when new takeoff item is committed with item type not present in the existing items', () => {
          component[`gridConfig`].jobItemTypes = [QuantityTakeoffItemType.window];
          const takeoffItem = {
            id: '1',
            itemDescription: 'item',
            itemType: QuantityTakeoffItemType.other,
            origin: OriginType.manual,
            estimateId: '1',
          } as QuantityTakeoffItem;
          (quantityTakeoffManagerFacade.loadColumnOptions as jest.Mock).mockClear();

          (quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
            payload: takeoffItem,
            type: 'quantityTakeoffCommitted',
          });

          expect(quantityTakeoffManagerFacade.loadColumnOptions).toHaveBeenCalled();
        });

        it('should end custom loading when takeoff manager is loaded', () => {
          const endLoadingSpy = jest.fn();
          (component.mepGrid.dxGrid.instance.instance as jest.Mock)
            .mockReturnValueOnce({ endCustomLoading: endLoadingSpy });
          component.isColumnOptionsChangesPending = false;
          component.loaderEnabled = true;

          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(component.loaderEnabled).toBeFalse();
        });

        // pure coverage test
        describe('ngOnDestroy', () => {
          it('should call the trigger to unsubscribe subscriptions', () => {
            const spy = jest.spyOn(component[`unsubscribe$`], 'next');

            component.ngOnDestroy();

            expect(spy).toHaveBeenCalled();
          });
        });

        describe('updatedCurrentGridStateInfo', () => {
          it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined', () => {
            component.isRowSelected = false;
            component.elementRowSelected = false;
            (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce(undefined);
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
            component.currentGridStateInfo = gridState;
  
            component[`updatedCurrentGridStateInfo`]();
  
            expect(component.currentGridStateInfo).toEqual(gridState);
          });
  
          it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined', () => {
            component.isRowSelected = false;
            component.elementRowSelected = false;
            (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce(300);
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
            component.currentGridStateInfo = gridState;
            const expectedGridState = {
              ...gridState,
              columns: gridState.columns.map(x => ({ ...x, visibleWidth: 300  }))
            };
  
            component[`updatedCurrentGridStateInfo`]();
  
            expect(component.currentGridStateInfo).toEqual(expectedGridState);
          });
        });

        describe('onApplyChanges', () => {
          it('should apply the hidden and visible columns settings on Apply changes', async () => {
            const spy = jest.spyOn(component[`visibleColumnsListChange$`], 'next');
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            component.hiddenColumnsList = undefined;

            const applyChangesEvent = { visibleList: [{ id: 'itemDescription', text: 'Item Description' }] };
            component.onApplyChanges(applyChangesEvent);

            expect(component.updatedVisibleColumnsList).toEqual(applyChangesEvent.visibleList);
            expect(component.isColumnOptionsChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(applyChangesEvent.visibleList);
          });

          it('should not apply the hidden and visible columns settings on Apply changes, if the setting is the same', async () => {
            const spy = jest.spyOn(component[`visibleColumnsListChange$`], 'next');
            const visibleList = [{ id: 'itemDescription', text: 'Item Description' }];
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock)
              .mockReturnValueOnce(visibleList.map(x => ({ name: x.id, type: '1' })));

            const applyChangesEvent = { visibleList };
            component.onApplyChanges(applyChangesEvent);

            expect(component.isColumnOptionsChangesPending).toBeFalsy();
            expect(spy).not.toHaveBeenCalled();
          });
        });

        describe('handleColumnVisibilityAndOrder', () => {
          it('should set the visibility and order based on the new visible columns', () => {
            const visibleListColumn = ['itemDescription'];
            (gridConfig.getAllApplicableColumns).mockReturnValueOnce(visibleListColumn);
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock)
              .mockReturnValueOnce([{ name: 'itemDescription' }]);
            const columnOptionsSpy = component.mepGrid.dxGrid.instance.columnOption as jest.Mock;

            component[`handleColumnVisibilityAndOrder`](visibleListColumn);

            expect(columnOptionsSpy).toHaveBeenCalledWith('itemDescription', 'visible', true);
            expect(columnOptionsSpy).toHaveBeenCalledWith('itemDescription', 'visibleIndex', 1);
          });

          describe('handleItemDelete', () => {
            it('should set deleteItem to the provided event value', () => {
              const eventValue = true;

              component.updateIsOnlyRemainingElement(eventValue);

              expect(component.isOnlyRemainingElement).toBe(eventValue);
            });

            it('should set deleteItem to false when event value is false', () => {
              const eventValue = false;

              component.updateIsOnlyRemainingElement(eventValue);

              expect(component.isOnlyRemainingElement).toBe(eventValue);
            });
            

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
