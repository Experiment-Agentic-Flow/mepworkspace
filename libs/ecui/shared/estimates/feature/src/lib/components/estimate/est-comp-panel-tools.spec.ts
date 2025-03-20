// EstimateComponent side panel and toolbars tests
// import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
// import { Router } from '@angular/router';
// import { By } from '@angular/platform-browser';
// import { EstimateComponent, PtbItemNames } from './estimate.component';
// import { estCompBeforeEachAsync, setupGrid } from './estimate.component.spec';
// import { of, throwError } from 'rxjs';

// import { ChangeMethod, ChangeType} from '@hcworkspace/ecui/utils-common-model';
// import { Estimate } from '../../..';
// import { EstimateItemHistoryService } from '@hcworkspace/ecui/shared/estimates/data-access';
// import { SidePanelComponent, ViewInfoKeys } from '@hcworkspace/ecui/ui-common';
// import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totalspagerowitem';
// import { TrackableChangeDto } from '@hcworkspace/ecui/shared/estimates/data-access';
// import { TypeId } from '../../data/TypeId';
// import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

// describe('EstimateComponent tests for side panel, panel toolbar, and toolbar', () => {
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

//     // Side panel
//     it('onOpenSidePanel', () => {
//         const spy = spyOn(component.sidePanel, 'show');
//         component.onOpenSidePanel();
//         expect(spy).toHaveBeenCalled();

//         component.sidePanel = new SidePanelComponent();
//         component.selectedPanelToolbarName = PtbItemNames.groupSort;
//         component.onOpenSidePanel();
//         expect(spy).toHaveBeenCalled();

//         component.sidePanel = undefined;
//         component.onOpenSidePanel();

//         component.sidePanel = new SidePanelComponent();
//         component.selectedPanelToolbarName = PtbItemNames.estimateInfo;
//         component.onOpenSidePanel();
//         expect(spy).toHaveBeenCalled();

//         component.onCloseSidePanel();
//         expect(component.sidePanel.isVisible).toBeFalsy();

//         const dto = new TrackableChangeDto();
//         dto.id = '1';
//         dto.idOfRecord = '1';
//         dto.typeIdOfRecord = TypeId.EstimateItem;
//         dto.changeType = ChangeType.Update;
//         dto.changeMethod = ChangeMethod.CellEdit;
//         dto.baseChangeFieldName = 'code';
//         dto.timeStamp = new Date();
//         dto.userId = 'uid';
//         dto.userName = 'userName';
//         dto.fromValues = {
//             code: undefined, costItemsByCode: "{}", wbsItemsByCode: JSON.stringify(undefined),
//             imageName: undefined, memo: undefined, note: undefined, isTaxable: undefined
//         };
//         dto.toValues = {
//             code: 'Code', costItemsByCode: "{}", wbsItemsByCode: JSON.stringify({'UniFormat_1#UniFormat': {code: 'A', name: 'Name'}}),
//             imageName: 'image.jpg', memo: 'Memo', note: 'Note', isTaxable: true,
//             wbsChangeCodeName: 'wbsItemsByCode'
//         };
//         dto.addedRecord = null;
//         dto.deletedRecord = null;

//         const eihSvc = TestBed.inject(EstimateItemHistoryService);
//         const spy5 = spyOn(eihSvc, 'getForEstimate').and.returnValue(of([dto]) as any);

//         component.selectedPanelToolbarName = PtbItemNames.changeHistory;
//         component.onOpenSidePanel();
//         component.doLoadHistoryFromService(component.estimate);
//         expect(spy5).toHaveBeenCalled();

//         component.doLoadHistoryFromService(component.estimate);
//         spy5.and.returnValue(throwError('error') as any);
//         component.doLoadHistoryFromService(component.estimate);
//     });

//     it('handle panel toolbar', () => {
//         expect(component.panelToolbarHelper.items.length).toBe(Object.keys(PtbItemNames).length);

//         component.estimate = new Estimate('1', 'test');
//         component.estimate.info.projectSize = 1000;
//         component.estimate.info.projectUnit = 'm2';

//         const spy = spyOn(component.sidePanel, 'show');
//         component.selectPanelTooblarItem(PtbItemNames.estimateInfo);
//         fixture.detectChanges();

//         expect(spy).toHaveBeenCalled();
//         expect(component.selectedPanelToolbarName).toBe(PtbItemNames.estimateInfo);

//         component.updateEstimate({fieldName: 'name', oldValue: 'test'});
//         document.getElementById('units-comboInput').remove();
//         component.updateEstimate({fieldName: 'info.projectSize', oldValue: 1000});
//         component.onCloseSidePanel();

//         component.selectPanelTooblarItem(PtbItemNames.groupSort);
//         fixture.detectChanges();

//         expect(component.selectedPanelToolbarName).toBe(PtbItemNames.groupSort);
//         component.onCloseSidePanel();

//         component.selectPanelTooblarItem(PtbItemNames.estimateWbs);
//         fixture.detectChanges();

//         expect(component.selectedPanelToolbarName).toBe(PtbItemNames.estimateWbs);
//         component.onCloseSidePanel();
//         expect(component.sidePanel.isVisible).toBeFalsy();
//         expect(component.isCreateWbsSidePanelViewMode).toBeFalsy();

//         component.selectPanelTooblarItem(PtbItemNames.filter);
//         fixture.detectChanges();
//         component.onCloseSidePanel();

//         component.selectPanelTooblarItem(PtbItemNames.takeoffCalculator);

//         expect(component.selectedPanelToolbarName).toBe(PtbItemNames.takeoffCalculator);
//         expect(component.activeSidePanelIsTakeoffCalc).toBeFalsy();

//         component.onCloseSidePanel();
//         expect(component.sidePanel.isVisible).toBeFalsy();
//         expect(component.isCreateWbsSidePanelViewMode).toBeFalsy();

//         component.isCreateWbsSidePanelViewMode = true;
//         component.sidePanel = undefined;
//         component.onCloseSidePanel();
//         expect(component.isCreateWbsSidePanelViewMode).toBeTruthy();
//     });

//     it('should display create panel view mode', () => {
//         component.isCreateWbsSidePanelViewMode = false;
//         component.displayCreateWbsPanelView({caller: 'estimate-wbs', wbsType: WbsTypeClients.estimate});
//         expect(component.isCreateWbsSidePanelViewMode).toBe(true);
//     });

//     it('should close side panel', () => {
//         component.isCreateWbsSidePanelViewMode = true;
//         component.onCloseSidePanel();
//         expect(component.isCreateWbsSidePanelViewMode).toBe(false);
//     });

//     it('on WBS Create Cancel', () => {
//         component.isCreateWbsSidePanelViewMode = true;
//         component.onWBSCancel();
//         expect(component.isCreateWbsSidePanelViewMode).toBeFalsy();
//     });

//     it('onToolbarButton',()=>{
//         const focusSpy = spyOn(component.spreadsheet.flexGrid, 'focus');
//         component.onToolbarButton('refresh');
    
//         component.onToolbarButton('delete');
    
//         component.onToolbarButton('cut');
    
//         component.onToolbarButton('paste');
    
//         component.estimate = new Estimate('test', 'test');
//         const printSpy = spyOn(component.spreadsheet, 'print');
//         component.onToolbarButton('print');
//         expect(printSpy).toHaveBeenCalled();
        
//         const exportSpy = spyOn(component.spreadsheet.helper, 'export');
//         component.onToolbarButton('export');
//         expect(exportSpy).toHaveBeenCalled();
    
//         component.onToolbarButton('copy');
//         //expect(focusSpy).toHaveBeenCalled();
    
//         component.onToolbarButton('reprice');
//     });

//     it('printExportFunctors', () => {
//         expect(component.printExportFunctors).toBeUndefined();
    
//         component.selectedEstimateViewId = ViewInfoKeys.TotalsPage;
//         expect(component.printExportFunctors).toBeDefined();
    
//         const dataItem = new TotalsPageRowItem('1', '2', '');
//         dataItem.type = TotalsPageRowItemType.Spacer;
//         component.printExportFunctors.itemExcludedFunc(dataItem);
//         component.printExportFunctors.beforePrintFunc(dataItem);
//         component.printExportFunctors.afterPrintFunc(dataItem);
//     });

//     xit('Can set WBS panel toolbar item', () => {
//         const router = TestBed.inject(Router);
//         spyOnProperty(router, 'url').and.returnValue('/estimates/1/wbs' as any);
        
//         setupGrid(component);
//         const item = component.panelToolbarHelper.items.firstOrDefault(it => it.selected);
//         expect(item).toBeDefined();
//         expect(item.name).toBe(PtbItemNames.estimateWbs);
//     });

//     it('should get the list of toolbar icons in the grid', () => {
//         const toolbarItems = fixture.debugElement.queryAll(By.css('#toolbar-icons'));
//         fixture.detectChanges();
//         expect(toolbarItems.length).toEqual(6); // 7 if TWINE_Alternates
    
//         toolbarItems[0].nativeElement.click();
//         fixture.detectChanges();
    
//         expect(toolbarItems[0].nativeElement.classList.contains('selected')).toBeTruthy();
//         expect(toolbarItems[1].nativeElement.classList.contains('selected')).toBeFalsy();
    
//         toolbarItems[1].nativeElement.click();
//         fixture.detectChanges();
//         expect(toolbarItems[0].nativeElement.classList.contains('selected')).toBeFalsy();
//         expect(toolbarItems[1].nativeElement.classList.contains('selected')).toBeTruthy();
//     });

//     it('validateSidePanelData', () => {
//         component.estimate = new Estimate('1', 'test');
//         component.estimate.info.projectSize = 1000;
//         component.estimate.info.projectUnit = 'm2';
    
//         expect(component.panelToolbarHelper.items.length).toBe(Object.keys(PtbItemNames).length);
    
//         component.panelToolbarHelper.items[1].selected = true;
//         component.panelToolbarHelper.items[1].disabled = true;
    
//         component.validateSidePanelData();
//         expect(component.panelToolbarHelper.items[0].selected).toBeTruthy();
    
//         const router = TestBed.inject(Router);
//         spyOnProperty(router, 'url').and.returnValue('/estimates/1/wbs' as any);
//         component.panelToolbarHelper.items[1].selected = true;
//         component.panelToolbarHelper.items[1].disabled = true;
    
//         component.validateSidePanelData();
//     });
// })