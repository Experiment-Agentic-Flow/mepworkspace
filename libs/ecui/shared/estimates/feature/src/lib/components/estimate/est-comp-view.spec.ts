// EstimateComponent view tests
// import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
// import { EstimateComponent } from './estimate.component';
// import { estCompBeforeEachAsync } from './estimate.component.spec';
// import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
// import $ from 'jquery';

// import { DataType } from  '@hcworkspace/ecui/utils-common-model';
// import { EstimateItem, StateService } from '../../..';
// import { TypeId } from '../../data/TypeId';
// import { 
//     MoreKeys, ViewConditionInfo, ViewInfo, ViewInfoKeys, ViewInfoOperations, ViewInfoType, ViewOperationData, 
//     ViewSortInfo, GroupMode, GroupOverrideDescripOrName, ColumnOperationData, ColumnInfoOperations
// } from '@hcworkspace/ecui/ui-common';
// import { UserAppDataViewModel } from '@hcworkspace/ecui/shared/components';
// import { of } from 'rxjs';

// describe('EstimateComponent View Tests', () => {
//     let component: EstimateComponent;
//     let fixture: ComponentFixture<EstimateComponent>;

//     beforeEach(async() => {
//         await estCompBeforeEachAsync();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(EstimateComponent);
//         component = fixture.componentInstance;       
//         fixture.detectChanges();
//     });

//     // Grid has some columns and component has some views
//     // View UTs
//     describe('Views', () => {
//         it('edit column header and format', () => {
//             const vi = component.viewState.getViewInfo();
//             expect(vi).toBeDefined();
//             expect(component.viewTypeIsEstimateItem).toBeTruthy();

//             if (!vi.conditions.length) {
//                 vi.conditions = [new ViewConditionInfo(TypeId.EstimateItem, 'code', 'Code', DataType.String)];
//             }
//             component.chipHelper.resetConditions();

//             component.viewState.showColumnLabelModal(0);
//             expect(component.spreadsheet.columnModalStyle).toBeDefined();

//             const view = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
//             let data = new ColumnOperationData(ColumnInfoOperations.EditColumnLabel, view.columns[0], 0);
//             component.spreadsheet.closeColumnModal(data);

//             component.viewState.showColumnFormatModal(1);

//             data = new ColumnOperationData(ColumnInfoOperations.EditColumnFormat, view.columns[0], 0);
//             component.spreadsheet.closeColumnModal(data);

//             component.viewState.setViewInfo(component.views.find(v => v.id === ViewInfoKeys.TotalsPage));
//             expect(component.viewTypeIsTotalsPageItem).toBeTruthy();
//         });

//         it('hide column and edit view', () => {
//             expect(component.viewState.getViewInfo()).toBeDefined();

//             expect(component.spreadsheet.columnCommandExecuter.queryHideColumn(undefined)).toBeTruthy();
//             component.spreadsheet.columnCommandExecuter.executeHideColumn(2);
//             expect(component.viewHasBeenEdited).toBeTruthy();
//         });

//         it('changeView - chips', () => {
//             const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
//             vi.sorts = [
//                 new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
//                 new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
//             ];
//             vi.conditions = [
//                 new ViewConditionInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
//                 new ViewConditionInfo(EstimateItem.typeId, 'description', 'Description', DataType.String)
//             ];
//             component.viewState.setViewInfo(vi);
//             component.views = [vi];

//             component.changeView(ViewInfoKeys.Takeoff);
//             fixture.detectChanges();

//             expect(component.viewState.getViewInfo().id).toBe(component.views[0].id);
//             expect(component.selectedEstimateViewId).toBe(component.views[0].id);

//             expect(component.chipHelper.chipItems.length).toBe(2);
//             expect(component.chipHelper.chipItemsFilter.length).toBe(2);

//             component.chipHelper.onRemoveChip(component.chipHelper.chipItems[0]);
//             component.chipHelper.onRemoveChipFilter(component.chipHelper.chipItemsFilter[0]);

//             expect(component.chipHelper.chipItems.length).toBe(1);
//             expect(component.chipHelper.chipItemsFilter.length).toBe(1);
//         });

//         it('changeView - no change', () => {
//             // Setup
//             const v1 = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
//             v1.key = v1.id;
//             v1.viewRecTypeId = TypeId.EstimateItem;
//             component.viewState.setViewInfo(v1);

//             const v2 = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2');
//             v2.key = v2.id;
//             v2.viewRecTypeId = TypeId.EstimateItem;
//             component.views = [v1, v2];

//             component.changeView('2');
//             fixture.detectChanges();

//             expect(component.viewState.getViewInfo().id).toBe(component.views[1].id);
//             expect(component.selectedEstimateViewId).toBe(component.views[1].id);
//             expect(component.chipHelper.chipItems.length).toBe(0);

//             component.panelToolbarItemTakeoffCalc.selected = true;
//             component.changeView(ViewInfoKeys.Takeoff);
//         });

//         it('changeView - onPromptSaveView', () => {
//             const helper = new TestHelper(fixture.debugElement);
//             expect(component.confirmModal).toBeDefined();
//             expect($('#bs-confirm').hasClass('show')).toBeFalsy();

//             // Just check if modal can show and hide
//             component.onPromptSaveView('Labor');
//             fixture.detectChanges();

//             expect($('#bs-confirm').hasClass('show')).toBeTruthy();
//             helper.cantHaveIds(['logic-bs-confirm']);
//         });

//         it('changeView - confirmOk', () => {
//         // Setup
//         const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
//         component.viewState.setViewInfo(vi);

//         component.confirmSaveViewOk();
//         fixture.detectChanges();

//         expect($('#view-modal').hasClass('show')).toBeTruthy();
//         expect(component.viewPopup.operation).toBe(ViewInfoOperations.SaveAs);
//         });

//         it('changeView - confirmCancel', () => {
//         // Add 1 UV
//         component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
//         const uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
//         component.views = [uv];
//         component.viewState.setViewInfo(uv);
//         uv.changedByUser = true;

//         component.confirmSaveViewCancel();
//         expect(component.views[0].changedByUser).toBeFalsy();
//         });

//         it('changeView - group/sort', () => {
//         const fieldName = 'wbsItemsByCode.UniFormat_3#UniFormat';
//         const vsi = new ViewSortInfo(EstimateItem.typeId, fieldName + '.code', 'UniFormat: UniFormat 3 Code', DataType.String, GroupMode.HeadTotals);
//         vsi.groupHeadDescripOrName = new GroupOverrideDescripOrName('description', DataType.String, "{{" + fieldName + ".code}} - {{" + fieldName + ".name}}", '(Unassigned)', fieldName);
//         const vi = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2');
//         vi.sorts = [ vsi ];

//         component.viewState.setViewInfo(vi);
//         component.views = [vi];

//         component.changeView('2');
//         expect(vi).toBeDefined();
//         });
//     });

//     describe('onViewMenu', () => {
//         it('common', () => {
//           expect(component.viewMenuResult).toBeUndefined();
//           expect(component.viewModalStyle).toBeDefined();
//           expect(component.viewModal).toBeDefined();
//           expect(component.viewPopup).toBeDefined();
//         });
    
//         it(ViewInfoOperations.SaveAs, () => {
//           expect($('#view-modal').hasClass('show')).toBeFalsy();
    
//           // Just check if modal can show and hide; w/o proper setup, view state has view named empty
//           component.onViewMenu(ViewInfoOperations.SaveAs);
//           expect($('#view-modal').hasClass('show')).toBeTruthy();
    
//           component.viewState.getViewInfo().changedByUser = true;
//           component.closeViewModal(undefined);
//           expect($('#view-modal').hasClass('show')).toBeFalsy();
//         });
//         it(ViewInfoOperations.Rename, () => {
//           component.onViewMenu(ViewInfoOperations.Rename);
//           expect($('#view-modal').hasClass('show')).toBeTruthy();
//         });
//         it(ViewInfoOperations.Default, () => {
//           expect(component.viewInfoLoader.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
//           component.viewState.setViewInfo(ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Labor', '2'));
//           component.onViewMenu(ViewInfoOperations.Default);
//           expect(component.viewInfoLoader.getDefaultViewId()).toBe('2');
//         });
//         it(ViewInfoOperations.Save, () => {
//           // Add 1 UV
//           component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2'));
//           const uv = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
//           component.views = [uv];
//           component.viewState.setViewInfo(uv);
//           uv.changedByUser = true;
    
//           component.onViewMenu(ViewInfoOperations.Save);
//           expect(component.views[0].changedByUser).toBeFalsy();
//         });
    
//         it(MoreKeys.Delete, () => {
//           component.onViewMenu(MoreKeys.Delete);
//           expect($('#view-modal').hasClass('show')).toBeTruthy();
//         });
//         it(MoreKeys.Duplicate, () => {
//           component.onViewMenu(MoreKeys.Duplicate);
//           expect($('#view-modal').hasClass('show')).toBeTruthy();
//         });
//       it(MoreKeys.Pin, () => {
//         const PinnedViews = [{ type: ViewInfoType.User, name: 'My Takeoff' }];
//         const userAppData = new UserAppDataViewModel();
//         userAppData.value = {
//           addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
//           settings: { dontAskClipboardFF: false, Views: { PinnedViews } },
//           itemsOrAssembliesSelections: [],
//         };
//         component.userAppData = userAppData;

//         component.onViewMenu(MoreKeys.Pin);
//         expect(component.userAppData.value.settings.Views.PinnedViews).toBe(PinnedViews);
//       });
//       it(MoreKeys.UnPin, () => {
//         const PinnedViews = [{ type: ViewInfoType.User, name: 'My Takeoff' }];
//         const userAppData = new UserAppDataViewModel();
//         userAppData.value = {
//           addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
//           settings: { dontAskClipboardFF: false, Views: { PinnedViews } },
//           itemsOrAssembliesSelections: [],
//         };
//         component.userAppData = userAppData;

//         component.onViewMenu(MoreKeys.UnPin);
//         expect(component.userAppData.value.settings.Views.PinnedViews).toBe(PinnedViews);
//       });
//     });

//     describe('closeViewModal', () => {
//         xit(MoreKeys.Duplicate, () => {
//           const data = new ViewOperationData(MoreKeys.Duplicate);
//           data.view = ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff);
//           data.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
//           spyOn(component.snackbarService.onShow, 'emit');
    
//           component.closeViewModal(data);
//           expect(component.viewMenuResult).toBeDefined();
//           expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
//         });
    
//         xit(ViewInfoOperations.Rename, () => {
//           // Add 1 UV
//           component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));
    
//           const data = new ViewOperationData(ViewInfoOperations.Rename);
//           data.view = ViewInfo.create(ViewInfoType.User, 'User1', '1');
//           component.viewState.setViewInfo(data.view);
//           spyOn(component.snackbarService.onShow, 'emit');
//           component.onPromptSaveView('Labor');
    
//           component.closeViewModal(data);
//           expect(component.viewMenuResult).toBeDefined();
//           expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
//         });
    
//         xit(MoreKeys.Delete, () => {
//           const data = new ViewOperationData(MoreKeys.Delete);
//           data.view = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
//           data.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '2');
//           component.views = [ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)];
//           spyOn(component.snackbarService.onShow, 'emit');
//           component.changeView(ViewInfoKeys.Takeoff);
//           component.confirmSaveViewCancel();
    
//           component.views = [ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff)];
//           component.closeViewModal(data);
//           expect(component.viewMenuResult).toBeDefined();
//           expect(component.snackbarService.onShow.emit).toHaveBeenCalled();
//           expect(component.selectedEstimateViewId).toBe(ViewInfoKeys.Takeoff);
//           expect(component.viewState.getViewInfo().id).toBe(ViewInfoKeys.Takeoff);
//         });
    
//         xit(ViewInfoOperations.SaveAs, () => {
//           // Add 1 UV
//           component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));
//           component.views = [ViewInfo.create(ViewInfoType.User, 'User1', '1')];
//           component.viewState.setViewInfo(component.views[0]);
    
//           let data = new ViewOperationData(ViewInfoOperations.SaveAs);
//           data.view = component.views[0];
//           data.view.changedByUser = true;
//           data.clone = ViewInfo.create(ViewInfoType.User, 'User2', '2');
    
//           component.closeViewModal(data);
//           // TODO: Fix it
//           //expect(component.selectedEstimateView).toBe('2');
//           expect(component.views[0].changedByUser).toBeFalsy();
    
//           // Save it again
//           data = new ViewOperationData(ViewInfoOperations.SaveAs);
//           data.view = component.views[0];
//           data.view.changedByUser = true;
//           data.clone = component.views[0];
//           component.closeViewModal(data);
//           expect(component.views[0].changedByUser).toBeFalsy();
//         });
//     });

//     describe('Deactivate', () => {
//         beforeEach(() => {
//           // Add 1 UV
//           component.viewInfoLoader.addViewInfo(ViewInfo.create(ViewInfoType.User, 'User1', '1'));
    
//           component.views = [ViewInfo.create(ViewInfoType.User, 'User1', '1')];
//           component.viewState.setViewInfo(component.views[0]);
//         });
    
//         it('canDeactivate', () => {
//           expect(component.canDeactivate()).toBeTruthy();
    
//           component.views[0].changedByUser = true;
//           fixture.detectChanges();
    
//           expect(component.canDeactivate()).toBeDefined();
//           expect($('#bs-confirm').hasClass('show')).toBeTruthy();
//         });
    
//         it('confirmSaveViewOk', () => {
//           component.views[0].changedByUser = true;
//           spyOn(component.promptSaveSubject, 'emit');
    
//           component.canDeactivate();
//           component.confirmSaveViewOk();
//           fixture.detectChanges();
    
//           expect(component.promptSaveSubject.emit).toHaveBeenCalled();
//         });
    
//         xit('closeViewModal', () => {
//           component.selectedEstimateViewId = ViewInfoKeys.TotalsPage;
//           component.views[0].changedByUser = true;
//           component.onPromptSaveView('save');
//           component.closeViewModal(undefined);
//           expect(component.views[0]).toBe(component.viewState.getViewInfo());
    
//           component.views[0].changedByUser = true;
//           component.canDeactivate();
//           component.closeViewModal(undefined);
    
//           fixture.detectChanges();
//           expect(component.views[0].changedByUser).toBeFalsy();
//         });
//       });
// })