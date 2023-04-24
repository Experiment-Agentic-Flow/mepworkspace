import { Standard } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardsComponent } from './standards.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('StandardsComponent', () => {
  let component: StandardsComponent;
  let fixture: ComponentFixture<StandardsComponent>;
  let hvacFacade: HvacStandardsFacade;

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<Standard[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService, { deleteConfirmation() {} } as any),
        },
      ],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, SharedUserInterfaceMepCardModule, DxTemplateModule],
      declarations: [StandardsComponent, MepSpinnerDirectiveStub, DxPopupTestDoubleComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      component.mepTree = { treeView: { instance: { 
        selectItem(standardId) { }, 
        expandItem(standardId) { },
        beginUpdate() { },
        endUpdate() { }
      } } } as any;
    });
    it('should call hvacStandardsFacade.setSelectedStandard with undefined', () => {
      const standardId = 'standardId';
      hvacFacade.selectedStandardId$ = of(standardId);
      hvacFacade.setSelectedStandard = (standardId) => { };
      spyOn(hvacFacade, 'setSelectedStandard');

      component.ngOnInit();

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(undefined);
    });

    it('should call hvacStandardsFacade.loadStandards with shopId', () => {
      const testShopId = 'shopId';
      hvacFacade.selectedShopId$ = of(testShopId);
      hvacFacade.loadStandards = (shopId) => { };
      spyOn(hvacFacade, 'loadStandards');

      component.ngOnInit();

      expect(hvacFacade.loadStandards).toHaveBeenCalledTimes(1);
      expect(hvacFacade.loadStandards).toHaveBeenCalledWith(testShopId);
    });

    it('should call setToolbarItems once', () => {
      const toolbarSpy = spyOn(component, 'setToolbarItems');

      component.ngOnInit();

      expect(toolbarSpy).toHaveBeenCalledTimes(1);
    });

    it('should set dataSource to data from hvacStandardsFacade.standards$', () => {
      const testValue = [{ standardId: 'testId', name: 'testName' }] as Standard[];
      hvacFacade.selectedStandardId$ = of(null);
      hvacFacade.standards$ = of(testValue);

      component.ngOnInit();

      expect(component.standardsDataSource).toBe(testValue);
    });

    it(`should set the selectedStandardItem when the standards list changes and an item is selected, then call the tree's selectItem`, fakeAsync(() => {
      const selectItemSpy = spyOn(component.mepTree.treeView.instance, 'selectItem');
      const testId = 'testId';
      const testName = 'testName';
      const testValue = [{ standardId: testId, name: testName }, { standardId: 'testId2', name: 'testName2' }] as Standard[];
      hvacFacade.selectedStandardId$ = of(testId);
      hvacFacade.standards$ = of(testValue);
      component.selectedStandardItem = { standardId: testId, name: 'oldName' };

      component.ngOnInit();
      tick();

      expect(component.selectedStandardItem.name).toBe(testName);
      expect(selectItemSpy).toHaveBeenCalledWith(testId);
    }));

    it(`should set the selectedStandardItem when the standards list changes and an item is selected, and expand the selected standard if it was already expanded`, fakeAsync(() => {
      const expandItemSpy = spyOn(component.mepTree.treeView.instance, 'expandItem');
      const testId = 'testId';
      const testName = 'testName';
      const testValue = [{ standardId: testId, name: testName }, { standardId: 'testId2', name: 'testName2' }] as Standard[];
      hvacFacade.selectedStandardId$ = of(testId);
      hvacFacade.standards$ = of(testValue);
      component.selectedStandardItem = { standardId: testId, name: 'oldName' };
      component.expandedStandards = [testId];

      component.ngOnInit();
      tick();

      expect(component.selectedStandardItem.name).toBe(testName);
      expect(expandItemSpy).toHaveBeenCalledWith(testId);
    }));
  });

  describe('setToolbarItems', () => {
    describe('edit', () => {
      it('should call openEditDialog on item clicked', () => {
        const openDialogSpy = spyOn(component, 'openEditDialog');
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'editAction').itemClicked();
        expect(component.toolbarItems.length).toBe(3);
        expect(openDialogSpy).toHaveBeenCalled();
      });
    });

    describe('delete', () => {
      it('should call deleteStandard on item clicked', () => {
        const deleteSpy = spyOn(component, 'deleteStandard');
        component.setToolbarItems();
        fixture.detectChanges();
        component.selectedStandardItem = {standardId: 'standardId'};

        component.toolbarItems.find((t) => t.template === 'deleteAction').itemClicked();
        expect(component.toolbarItems.length).toBe(3);
        expect(deleteSpy).toHaveBeenCalled();
      });
    });
  });

  describe('dialog', () => {
    beforeEach(() => {
      component.dialog = { instance: { show() { }, hide() { } } } as any;
    });

    describe('openEditDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const showSpy = spyOn(component.dialog.instance, 'show');
        const selectedStandardItemName = 'selectedStandardItemName';
        component.selectedStandardItem = { name: selectedStandardItemName };

        const expectedParameters = {
          action: 'edit',
          input: selectedStandardItemName,
          title: 'en.hvacStandards.standards.editStandardDialog.editStandard',
          label: 'en.hvacStandards.standards.editStandardDialog.standardName',
          cancel: 'en.cancelButton',
          submit: 'en.saveButton',
          maxLength: 128,
          duplicateNameErrorMessage: 'en.hvacStandards.standards.editStandardDialog.duplicateNameMessage',
        };

        component.openEditDialog();

        expect(component.dialogParameters.action).toBe(expectedParameters.action);
        expect(component.dialogParameters.input).toBe(expectedParameters.input);
        expect(component.dialogParameters.title).toBe(expectedParameters.title);
        expect(component.dialogParameters.label).toBe(expectedParameters.label);
        expect(component.dialogParameters.cancel).toBe(expectedParameters.cancel);
        expect(component.dialogParameters.submit).toBe(expectedParameters.submit);
        expect(component.dialogParameters.maxLength).toBe(expectedParameters.maxLength);
        expect(component.dialogParameters.duplicateNameErrorMessage).toBe(expectedParameters.duplicateNameErrorMessage);
        expect(showSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('isSubmitButtonEnabled', () => {
      [
        { input: 'string', result: true },
        { input: '  string  ', result: true },
        { input: '    ', result: false },
        { input: '', result: false },
      ].forEach((testCase) => {
        it(`should be called with "${testCase.input}" and return ${testCase.result}`, () => {
          expect(component.isSubmitButtonEnabled(testCase.input)).toEqual(testCase.result);
        });
      });
    });

    describe('dialogCallback', () => {
      it('should call editStandard with the input string and call dialogHide', () => {
        const editSpy = spyOn(component, 'editStandard');
        const hideSpy = spyOn(component, 'dialogHide');
        const standardName = 'standardName';

        component.dialogCallback(standardName);

        expect(editSpy).toHaveBeenCalledWith(standardName);
        expect(hideSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('dialogHide', () => {
      it('should hide the dialog', () => {
        const hideSpy = spyOn(component.dialog.instance, 'hide');

        component.dialogHide();

        expect(hideSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('onDialogHidden', () => {
      it('should reset the dialog input parameter', () => {
        component.dialogParameters = { input: 'testInput' };

        component.onDialogHidden();

        expect(component.dialogParameters.input).toBeNull();
      });
    });

    describe('getStandardsForUniqueNameCheck', () => {
      it('should return the standards from the facade and filter out the selected standard', () => {
        const standards = [
          { standardId: 'Standard 1', name: 'Standard 1' },
          { standardId: 'Standard 2', name: 'Standard 2' },
          { standardId: 'Standard 3', name: 'Standard 3' },
        ] as Standard[];
        component.selectedStandardItem = { standardId: 'Standard 2' };

        hvacFacade.standards$ = of(standards);

        component.getStandardsForUniqueNameCheck().subscribe((filteredStandards) => {
          expect(filteredStandards.length).toEqual(2);
          expect(filteredStandards.find((m) => m.standardId == 'Standard 1')).toBeTruthy();
          expect(filteredStandards.find((m) => m.standardId == 'Standard 2')).toBeFalsy();
          expect(filteredStandards.find((m) => m.standardId == 'Standard 3')).toBeTruthy();
        });
      });
    });

    describe('editStandard', () => {
      it('should call editStandard on the facade with the standardId and a standardReplaceRequest', () => {
        const standardId = 'standardId';
        const standardName = 'standardName';
        const metalId = 'metalId';
        const metalName = 'metalName';
        const pressureClasses = [{name: 'pressureClass'}];
        const request = { name: standardName, metalId: metalId, metalName: metalName, pressureClasses: pressureClasses };
        component.selectedStandardItem = { standardId: standardId };
        component.standardsDataSource = [{standardId, name: standardName, metalId, metalName, pressureClasses: pressureClasses}];

        component.editStandard(standardName);

        expect(hvacFacade.editStandard).toHaveBeenCalledWith(standardId, request);
      });
    });

    describe('onItemClick', () => {
      let componentStub;

      beforeEach(() => {
        componentStub = { unselectAll() {}, selectItem(data) {} };
        component.mepTree = { treeView: { instance: { 
          selectItem(standardId) { }, 
          expandItem(standardId) { },
          beginUpdate() { },
          endUpdate() { }
        } } } as any;
      });

      it('should re-select the item', fakeAsync(() => {
        let event = { itemData: { standardId: 'standardId' }, component: componentStub };

        const unselectSpy = spyOn(event.component, 'unselectAll');
        const selectSpy = spyOn(event.component, 'selectItem');

        component.onItemClick(event);
        tick();

        expect(unselectSpy).toHaveBeenCalledTimes(1);
        expect(selectSpy).toHaveBeenCalledWith(event.itemData);
      }));

      it('should not set selectedStandardItem when the selectedStandardItem is undefined and event.standardId is undefined', fakeAsync(() => {
        let event = { itemData: 'testData', component: componentStub };

        component.onItemClick(event);
        tick();

        expect(component.selectedStandardItem).toBe(undefined);
      }));

      it('should not set selectedStandardItem when the selectedStandardItem.standardId and event.standardId have the same value', fakeAsync(() => {
        let event = { itemData: { standardId: 'standardId' }, component: componentStub };

        let standard = { standardId: 'standardId' };
        component.selectedStandardItem = standard;

        component.onItemClick(event);
        tick();

        // Expecting to keep the previous standard id
        expect(component.selectedStandardItem).not.toBe(event.itemData);
        expect(component.selectedStandardItem).toBe(standard);
      }));

      it('should set selectedStandardItem when selectedStandardItem is undefined and event.standardId is defined', fakeAsync(() => {
        let event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.onItemClick(event);
        tick();

        expect(component.selectedStandardItem).toBe(event.itemData);
      }));

      it('should set selectedStandardItem when selectedStandardItem.standardId has a different value than event.standardId', fakeAsync(() => {
        let event = { itemData: { standardId: 'newStandardId' }, component: componentStub };

        component.selectedStandardItem = { standardId: 'standardId' };

        component.onItemClick(event);
        tick();

        expect(component.selectedStandardItem).toBe(event.itemData);
      }));

      it('should call setSelectedStandard on the facade with the selected standardId', fakeAsync(() => {
        let event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.onItemClick(event);
        tick();

        expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith('standardId');
      }));

      it('should set isEditDisabled to false', fakeAsync(() => {
        let event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.isEditDisabled$.next(true);

        component.onItemClick(event);
        tick();

        expect(component.isEditDisabled$.value).toBeFalse();
      }));
    });
  });

  describe('onItemExpanded', () => {
    it('should add the item to the expandedStandards if it is not already present', () => {
      const event = {node: {key: 'testId'}};
      component.expandedStandards = ['newTestId'];

      component.onItemExpanded(event);

      expect(component.expandedStandards).toEqual(['newTestId', 'testId'])
    });

    it('should not add the item to the expandedStandards if it is already present', () => {
      const event = {node: {key: 'testId'}};
      component.expandedStandards = ['testId'];

      component.onItemExpanded(event);

      expect(component.expandedStandards).toEqual(['testId'])
    });
  });

  describe('onItemCollapsed', () => {
    it('should remove the item from the expandedStandards if it is present', () => {
      const event = {node: {key: 'testId'}};
      component.expandedStandards = ['oldTestId', 'testId'];

      component.onItemCollapsed(event);

      expect(component.expandedStandards).toEqual(['oldTestId'])
    });

    it('should not change the expandedStandards if the item is not present', () => {
      const event = {node: {key: 'invalidTestId'}};
      component.expandedStandards = ['testId'];

      component.onItemCollapsed(event);

      expect(component.expandedStandards).toEqual(['testId'])
    });
  });

  describe('deleteStandard', () => {
    const standardId = 'standardId';
    let dialogService;
    beforeEach(() => {
      component.selectedStandardItem = { standardId: standardId };
      component.standardsDataSource = [{standardId: standardId}, {standardId: 'testId'}] as Standard[];
      dialogService = TestBed.inject(MepDialogService);
      component.mepTree = { treeView: { instance: { 
        collapseItem(standardId) { },
        unselectItem(standardId) { },
      } } } as any;
    });

    it('should call hvacStandardsFacade.deleteStandard with the selected standard Id', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});

      component.deleteStandard(standardId);

      expect(hvacFacade.deleteStandard).toHaveBeenCalledWith(standardId);
    });

    it('should call set selectedStandardItem to undefined', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});

      component.deleteStandard(standardId);

      expect(component.selectedStandardItem).toBeUndefined();
    });

    it('should set isEditDisabled$ to true', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});
      component.isEditDisabled$.next(false);
      
      component.deleteStandard(standardId);

      expect(component.isEditDisabled$.value).toBeTrue();
    });

    it('should remove the deleted standard from standardsDataSource', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});
      component.isEditDisabled$.next(false);
      expect(component.standardsDataSource.length).toEqual(2);
      
      component.deleteStandard(standardId);

      expect(component.standardsDataSource.length).toEqual(1);
      expect(component.standardsDataSource.find(x => x.standardId == standardId)).toBeUndefined();
    });

    it('should remove the deleted standard from expandedStandards', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});
      component.isEditDisabled$.next(false);
      component.expandedStandards = [standardId, 'testId'];

      expect(component.expandedStandards.length).toEqual(2);
      
      component.deleteStandard(standardId);

      expect(component.expandedStandards.length).toEqual(1);
      expect(component.expandedStandards.find(x => x.standardId == standardId)).toBeUndefined();
    });

    it('should collapse and unselect the deleted standard', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});
      const collapseSpy = spyOn(component.mepTree.treeView.instance, 'collapseItem');
      const unselectSpy = spyOn(component.mepTree.treeView.instance, 'unselectItem');
      component.isEditDisabled$.next(false);
      
      component.deleteStandard(standardId);

      expect(collapseSpy).toHaveBeenCalledWith(standardId);
      expect(unselectSpy).toHaveBeenCalledWith(standardId);
    });

    it('should not call hvacStandardsFacade.deleteStandard if the deletion is not confirmed', () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({afterClosed$: of(false)});
      
      component.deleteStandard(standardId);

      expect(hvacFacade.deleteStandard).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call hvacStandardsFacade.setSelectedStandard with undefined', () => {
      const standardId = 'standardId';
      hvacFacade.selectedStandardId$ = of(standardId);
      hvacFacade.setSelectedStandard = (standardId) => { };
      spyOn(hvacFacade, 'setSelectedStandard');

      component.ngOnDestroy();

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(undefined);
    });
  });
});
