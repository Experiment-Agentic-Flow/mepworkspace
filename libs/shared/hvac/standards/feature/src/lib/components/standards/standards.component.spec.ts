import { Metal, PressureClass, Shape, Standard } from '@hcworkspace/shared/hvac/standards/model';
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
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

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
    hvacFacade.selectedPressureClassId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<Standard[]>();
    hvacFacade.metals$ = new Observable<Metal[]>();

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService, { deleteConfirmation() { } } as any),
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
      component.mepTree = {
        treeView: {
          instance: {
            selectItem(standardId) { },
            expandItem(standardId) { },
            beginUpdate() { },
            endUpdate() { },
            unselectAll() { },
            getScrollable(){ 
              return {
                scrollTop() {},
                scrollTo() {}
              }
            }
          }
        }
      } as any;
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

    it('should call setupBreadcrumbs once', () => {
      const breadcrumbsSpy = spyOn(component, 'setupBreadcrumbs');

      component.ngOnInit();

      expect(breadcrumbsSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setToolbarItems once', () => {
      const toolbarSpy = spyOn(component, 'setToolbarItems');

      component.ngOnInit();

      expect(toolbarSpy).toHaveBeenCalledTimes(1);
    });

    describe('selectedShopId$', () => {
      it('should call hvacStandardsFacade.loadStandards with shopId', () => {
        const testShopId = 'shopId';
        hvacFacade.selectedShopId$ = of(testShopId);
        hvacFacade.loadStandards = (shopId) => { };
        spyOn(hvacFacade, 'loadStandards');

        component.ngOnInit();

        expect(hvacFacade.loadStandards).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadStandards).toHaveBeenCalledWith(testShopId);
      });
    });

    describe('standards$', () => {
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
        component.selectedStandardItem = { standardId: testId, name: 'oldName' } as Standard;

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
        component.selectedStandardItem = { standardId: testId, name: 'oldName' } as Standard;
        component.expandedStandards = [testId];

        component.ngOnInit();
        tick();

        expect(component.selectedStandardItem.name).toBe(testName);
        expect(expandItemSpy).toHaveBeenCalledWith(testId);
      }));
    });

    describe('selectedPressureClassId$', () => {
      it('should set the behaviorSubjects if selectedPressureClassId is truthy', () => {
        hvacFacade.selectedPressureClassId$ = of('pressureClassId');
        component.isSpinnerVisible$.next(true);
        component.isEditDisabled$.next(false);
        component.isPressureClassSelected$.next(false);
        const spinnerSpy = spyOn(component.isSpinnerVisible$, 'next');
        const editSpy = spyOn(component.isEditDisabled$, 'next');
        const selectedSpy = spyOn(component.isPressureClassSelected$, 'next');

        component.ngOnInit();

        expect(spinnerSpy).toHaveBeenCalledWith(false);
        expect(editSpy).toHaveBeenCalledWith(true);
        expect(selectedSpy).toHaveBeenCalledWith(true);
      });

      it('should set the behaviorSubjects if selectedPressureClassId is falsy', () => {
        hvacFacade.selectedPressureClassId$ = of(null);
        component.isPressureClassSelected$.next(true);
        const selectedSpy = spyOn(component.isPressureClassSelected$, 'next');

        component.ngOnInit();

        expect(selectedSpy).toHaveBeenCalledWith(false);
      });
    });
  });

  describe('setToolbarItems', () => {
    describe('edit', () => {
      it('should call openEditStandardDialog on item clicked', () => {
        const openDialogSpy = spyOn(component, 'openEditStandardDialog');
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'editAction').itemClicked();
        expect(component.toolbarItems.length).toBe(4);
        expect(openDialogSpy).toHaveBeenCalled();
      });
    });

    describe('delete', () => {
      it('should call deleteStandard on item clicked', () => {
        const deleteSpy = spyOn(component, 'deleteStandard');
        component.setToolbarItems();
        fixture.detectChanges();
        component.selectedStandardItem = { standardId: 'standardId' } as Standard;

        component.toolbarItems.find((t) => t.template === 'deleteAction').itemClicked();
        expect(component.toolbarItems.length).toBe(4);
        expect(deleteSpy).toHaveBeenCalled();
      });
    });

    describe('add', () => {
      it('should toggle isAddTreeItemPopoverVisible on item clicked', () => {
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'addAction').itemClicked();
        expect(component.toolbarItems.length).toBe(4);
        expect(component.isAddTreeItemPopoverVisible).toBeTrue();

        component.toolbarItems.find((t) => t.template === 'addAction').itemClicked();
        expect(component.isAddTreeItemPopoverVisible).toBeFalse();
      });
    });
  });

  describe('setupBreadcrumbs', () => {
    it('should set the breadcrumbs and defaultBreadcrumbs to have two items: landing and standards', () => {
      const expectedBreadcrumbs: Breadcrumb[] = [{
        id: 'landingPageBreadcrumb',
        name: 'en.hvacStandards.navigation.landing',
        path: '/'
      },
      {
        id: 'standardsPageBreadcrumb',
        name: 'en.hvacStandards.navigation.standards',
      }];
      component.breadcrumbs = [];
      component.defaultBreadcrumbs = [];

      component.setupBreadcrumbs();

      expect(component.breadcrumbs).toEqual(expectedBreadcrumbs);
      expect(component.defaultBreadcrumbs).toEqual(expectedBreadcrumbs);
    });
  });

  describe('dialog', () => {
    beforeEach(() => {
      component.dialog = { instance: { show() { }, hide() { } } } as any;
    });

    describe('openAddStandardDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = spyOn(component.dialog.instance, 'show');
        const dialogParameterManagerSpy = spyOn(component.manageDialogHandler, 'createAddStandardDialog').and.returnValue(expectedParameters);

        component.openAddStandardDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTrue();
      });
    });

    describe('openAddPressureDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {

        //TODO - to implement
        component.openAddPressureDialog();
      });
    });

    describe('openEditStandardDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = spyOn(component.dialog.instance, 'show');
        const dialogParameterManagerSpy = spyOn(component.manageDialogHandler, 'createEditStandardDialog').and.returnValue(expectedParameters);

        component.openEditStandardDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTrue();
      });
    });
  });

  describe('onItemClick', () => {
    let componentStub;

    beforeEach(() => {
      componentStub = { unselectAll() { }, selectItem(data) { } };
      component.mepTree = {
        treeView: {
          instance: {
            selectItem(standardId) { },
            expandItem(standardId) { },
            beginUpdate() { },
            endUpdate() { },
          }
        }
      } as any;
    });

    it('should re-select the item', fakeAsync(() => {
      const event = { itemData: { standardId: 'standardId' }, component: componentStub };

      const unselectSpy = spyOn(event.component, 'unselectAll');
      const selectSpy = spyOn(event.component, 'selectItem');

      component.onItemClick(event);
      tick();

      expect(unselectSpy).toHaveBeenCalledTimes(1);
      expect(selectSpy).toHaveBeenCalledWith(event.itemData);
    }));

    describe('standard', () => {
      it('should not set selectedStandardItem when the selectedStandardItem is undefined and event.standardId is undefined', () => {
        const event = { itemData: 'testData', component: componentStub };

        component.onItemClick(event);

        expect(component.selectedStandardItem).toBe(undefined);
      });

      it('should not set selectedStandardItem when selectedPressureClassItem is truthy', () => {
        const event = { itemData: { standardId: 'standardId' }, component: componentStub };
        component.selectedPressureClassItem = 'test' as any;

        const standard = { standardId: 'standardId2' } as Standard;
        component.selectedStandardItem = standard;

        component.onItemClick(event);

        // Expecting to keep the previous standard id
        expect(component.selectedStandardItem).not.toBe(standard);
        expect(component.selectedStandardItem).toBe(event.itemData as Standard);
      });

      it('should not set selectedStandardItem when the selectedStandardItem.standardId and event.standardId have the same value', () => {
        const event = { itemData: { standardId: 'standardId' }, component: componentStub };

        const standard = { standardId: 'standardId' } as Standard;
        component.selectedStandardItem = standard;

        component.onItemClick(event);

        // Expecting to keep the previous standard id
        expect(component.selectedStandardItem).not.toBe(event.itemData as Standard);
        expect(component.selectedStandardItem).toBe(standard);
      });

      it('should set selectedStandardItem when selectedStandardItem is undefined and event.standardId is defined', () => {
        const event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.onItemClick(event);

        expect(component.selectedStandardItem).toBe(event.itemData as Standard);
      });

      it('should set selectedStandardItem when selectedStandardItem.standardId has a different value than event.standardId', () => {
        const event = { itemData: { standardId: 'newStandardId' }, component: componentStub };

        component.selectedStandardItem = { standardId: 'standardId' } as Standard;

        component.onItemClick(event);

        expect(component.selectedStandardItem).toBe(event.itemData as Standard);
      });

      it('should call loadStandard on the facade with the selected standardId', () => {
        const event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.onItemClick(event);

        expect(hvacFacade.loadStandard).toHaveBeenCalledWith('standardId');
      });

      it('should call setSelectedStandard on the facade with the selected standardId', () => {
        const event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.onItemClick(event);

        expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith('standardId');
      });

      it('should add the standard as the final breadcrumb', () => {
        const id = 'standardId';
        const name = 'standard';
        const event = { itemData: { standardId: id, name: name }, component: componentStub };
        const expectedBreadcrumb = { id, name };
        component.onItemClick(event);

        expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
        expect(component.breadcrumbs.length).toEqual(3);
      });

      it('should add the standard as the final breadcrumb even if a pressureClass is selected', () => {
        const id = 'standardId';
        const name = 'standard';
        const event = { itemData: { standardId: id, name: name }, component: componentStub };
        const expectedBreadcrumb = { id, name };
        component.breadcrumbs = [
          ...component.defaultBreadcrumbs,
          {
            id: 'test id 1',
            name: 'test name 1'
          },
          {
            id: 'test id 2',
            name: 'test name 2'
          }
        ]

        component.onItemClick(event);

        expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
        expect(component.breadcrumbs.length).toEqual(3);
      });

      it('should add the standard as the final breadcrumb even if that standard was selected previously', () => {
        const id = 'standardId';
        const name = 'standard';
        const event = { itemData: { standardId: id, name: name }, component: componentStub };
        const expectedBreadcrumb = { id, name };
        component.selectedStandardItem = event.itemData as any;
        component.breadcrumbs = [
          ...component.defaultBreadcrumbs,
          {
            id: 'test id 1',
            name: 'test name 1'
          },
          {
            id: 'test id 2',
            name: 'test name 2'
          }
        ]

        component.onItemClick(event);

        expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
        expect(component.breadcrumbs.length).toEqual(3);
      });

      it('should set selectedPressureClassItem to null', () => {
        const event = { itemData: { standardId: 'standardId' }, component: componentStub };

        component.selectedPressureClassItem = { pressureClassId: 'pressureClassId' } as PressureClass;

        component.onItemClick(event);

        expect(component.selectedPressureClassItem).toBeNull();
      });
    });

    describe('pressureClass', () => {
      beforeEach(() => {
        component.pressureClasses = {
          selectedShape: Shape.Rectangular
        } as any;
      });

      it('should not set selectedPressureClassItem when the selectedPressureClassItem is undefined and event.pressureClassId is undefined', () => {
        const event = { itemData: 'testData', component: componentStub };

        component.onItemClick(event);

        expect(component.selectedPressureClassItem).toBe(undefined);
      });

      it('should not set selectedPressureClassItem when the selectedPressureClassItem.pressureClassId and event.pressureClassId have the same value', () => {
        const event = { itemData: { pressureClassId: 'pressureClassId' }, node: { parent: { key: 'standardId' } }, component: componentStub };

        const pressureClass = { pressureClassId: 'pressureClassId' } as PressureClass;
        component.selectedPressureClassItem = pressureClass;

        component.onItemClick(event);

        // Expecting to keep the previous pressureClass id
        expect(component.selectedPressureClassItem).not.toBe(event.itemData as PressureClass);
        expect(component.selectedPressureClassItem).toBe(pressureClass);
      });

      it('should set selectedPressureClassItem when selectedPressureClassItem is undefined and event.pressureClassId is defined', () => {
        const event = { itemData: { pressureClassId: 'pressureClassId' }, node: { parent: { key: 'standardId' } }, component: componentStub };

        component.onItemClick(event);

        expect(component.selectedPressureClassItem).toBe(event.itemData as PressureClass);
      });

      it('should set selectedPressureClassItem when selectedPressureClassItem.pressureClassId has a different value than event.pressureClassId', () => {
        const event = { itemData: { pressureClassId: 'newPressureClassId' }, node: { parent: { key: 'standardId' } }, component: componentStub };

        component.selectedPressureClassItem = { pressureClassId: 'pressureClassId' } as PressureClass;

        component.onItemClick(event);

        expect(component.selectedPressureClassItem).toBe(event.itemData as PressureClass);
      });

      it('should call setSelectedPressureClass on the facade with the selected pressureClassId', () => {
        const event = { itemData: { pressureClassId: 'pressureClassId' }, node: { parent: { key: 'standardId' } }, component: componentStub };

        component.onItemClick(event);

        expect(hvacFacade.setSelectedPressureClass).toHaveBeenCalledWith('pressureClassId');
      });

      it('should set selectedShape to rectangular when a pressureClass is selected', () => {
        const event = { itemData: { pressureClassId: 'pressureClassId' }, node: { parent: { key: 'standardId' } }, component: componentStub };
        component.pressureClasses.selectedShape = Shape.Round;

        component.onItemClick(event);

        expect(component.pressureClasses.selectedShape).toBe(Shape.Rectangular);
      });

      it('should set selectedStandardItem to null', () => {
        const event = { itemData: { pressureClassId: 'pressureClassId' }, node: { parent: { key: 'standardId' } }, component: componentStub };

        component.selectedStandardItem = { standardId: 'standardId' } as Standard;

        component.onItemClick(event);

        expect(component.selectedStandardItem).toBeNull();
      });
    });

    it('should add the standard as the second-to-last breadcrumb and the pressure class as the last breadcrumb', () => {
      const standardId = 'standardId';
      const standardName = 'standard';
      const pressureClassId = 'pressureClassId';
      const pressureClassName = 'pressureClassName';
      const event = { itemData: { pressureClassId: pressureClassId, name: pressureClassName }, node: { parent: { key: standardId, text: standardName } }, component: componentStub };
      const expectedStandardBreadcrumb = { id: standardId, name: standardName };
      const expectedPressureClassBreadcrumb = { id: pressureClassId, name: pressureClassName };
      component.onItemClick(event);

      expect(component.breadcrumbs[2]).toEqual(expectedStandardBreadcrumb);
      expect(component.breadcrumbs[3]).toEqual(expectedPressureClassBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(4);
    });
  });

  describe('onItemExpanded', () => {
    it('should add the item to the expandedStandards if it is not already present', () => {
      const event = { node: { key: 'testId' } };
      component.expandedStandards = ['newTestId'];

      component.onItemExpanded(event);

      expect(component.expandedStandards).toEqual(['newTestId', 'testId'])
    });

    it('should not add the item to the expandedStandards if it is already present', () => {
      const event = { node: { key: 'testId' } };
      component.expandedStandards = ['testId'];

      component.onItemExpanded(event);

      expect(component.expandedStandards).toEqual(['testId'])
    });
  });

  describe('onItemCollapsed', () => {
    it('should remove the item from the expandedStandards if it is present', () => {
      const event = { node: { key: 'testId' } };
      component.expandedStandards = ['oldTestId', 'testId'];

      component.onItemCollapsed(event);

      expect(component.expandedStandards).toEqual(['oldTestId'])
    });

    it('should not change the expandedStandards if the item is not present', () => {
      const event = { node: { key: 'invalidTestId' } };
      component.expandedStandards = ['testId'];

      component.onItemCollapsed(event);

      expect(component.expandedStandards).toEqual(['testId'])
    });
  });

  describe('deleteStandard', () => {
    const standardId = 'standardId';
    let dialogService;
    beforeEach(() => {
      component.selectedStandardItem = { standardId: standardId } as Standard;
      component.standardsDataSource = [{ standardId: standardId }, { standardId: 'testId' }] as Standard[];
      dialogService = TestBed.inject(MepDialogService);
      component.mepTree = {
        treeView: {
          instance: {
            collapseItem(standardId) { },
            unselectItem(standardId) { },
          }
        }
      } as any;
    });

    it('should call hvacStandardsFacade.deleteStandard with the selected standard Id', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deleteStandard(standardId);

      expect(hvacFacade.deleteStandard).toHaveBeenCalledWith(standardId);
    });

    it('should call set selectedStandardItem to undefined', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deleteStandard(standardId);

      expect(component.selectedStandardItem).toBeUndefined();
    });

    it('should set isEditDisabled$ to true', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);

      component.deleteStandard(standardId);

      expect(component.isEditDisabled$.value).toBeTrue();
    });

    it('should remove the deleted standard from standardsDataSource', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);
      expect(component.standardsDataSource.length).toEqual(2);

      component.deleteStandard(standardId);

      expect(component.standardsDataSource.length).toEqual(1);
      expect(component.standardsDataSource.find(x => x.standardId == standardId)).toBeUndefined();
    });

    it('should remove the deleted standard from expandedStandards', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);
      component.expandedStandards = [standardId, 'testId'];

      expect(component.expandedStandards.length).toEqual(2);

      component.deleteStandard(standardId);

      expect(component.expandedStandards.length).toEqual(1);
      expect(component.expandedStandards.find(x => x.standardId == standardId)).toBeUndefined();
    });

    it('should collapse and unselect the deleted standard', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const collapseSpy = spyOn(component.mepTree.treeView.instance, 'collapseItem');
      const unselectSpy = spyOn(component.mepTree.treeView.instance, 'unselectItem');
      component.isEditDisabled$.next(false);

      component.deleteStandard(standardId);

      expect(collapseSpy).toHaveBeenCalledWith(standardId);
      expect(unselectSpy).toHaveBeenCalledWith(standardId);
    });

    it('should not call hvacStandardsFacade.deleteStandard if the deletion is not confirmed', () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

      component.deleteStandard(standardId);

      expect(hvacFacade.deleteStandard).not.toHaveBeenCalled();
    });
  });

  describe('onBreadcrumbSelected', () => {
    beforeEach(() => {
      component.setupBreadcrumbs();
      component.breadcrumbs = [
        ...component.defaultBreadcrumbs,
        {
          id: 'standardId',
          name: 'standardName'
        },
        {
          id: 'pressureClassId',
          name: 'pressureClassName'
        }
      ];
    });
    it('should handle selection of standards root breadcrumb', () => {
      component.mepTree = {
        treeView: {
          instance: {
            unselectAll() { },
          }
        }
      } as any;
      spyOn(component.mepTree.treeView.instance, 'unselectAll');
      component.isPressureClassSelected$.next(true)
      component.selectedPressureClassItem = 'test' as any;
      component.selectedStandardItem = 'test' as any;

      component.onBreadcrumbSelected(1);

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(null);
      expect(component.mepTree.treeView.instance.unselectAll).toHaveBeenCalled();
      expect(component.isPressureClassSelected$.value).toBeFalse()
      expect(component.selectedPressureClassItem).toBeNull();
      expect(component.selectedStandardItem).toBeNull();
      expect(component.breadcrumbs.length).toEqual(2);
    });

    it('should handle selection of standard breadcrumb', () => {
      const mockElement = {
        click: function () { }
      } as any;

      spyOn(mockElement, 'click');
      spyOn(document, 'querySelector').and.returnValue(mockElement);
      const expectedSelector = `.dx-treeview-item span[title='${component.breadcrumbs[2].name}']`;

      component.onBreadcrumbSelected(2);

      expect(document.querySelector).toHaveBeenCalledWith(expectedSelector);
      expect(mockElement.click).toHaveBeenCalled();
    });

    it('should not handle selection of pressure class breadcrumb', () => {
      spyOn(document, 'querySelector');

      component.onBreadcrumbSelected(3);

      expect(document.querySelector).not.toHaveBeenCalled();
      expect(component.breadcrumbs.length).toEqual(4);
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
