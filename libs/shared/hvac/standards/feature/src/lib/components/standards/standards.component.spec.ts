import { PressureClass, Shape, Standard } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { HvacStandardsFacade, setSelectedStandard } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardsComponent } from './standards.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ActivatedRoute } from '@angular/router';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('StandardsComponent', () => {
  let component: StandardsComponent;
  let fixture: ComponentFixture<StandardsComponent>;
  let hvacFacade: HvacStandardsFacade;
  let activatedRouteMock: ActivatedRoute;

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);
    spyOnAllFunctions(hvacFacade);
    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.selectedPressureClassId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<Standard[]>();
    hvacFacade.isSpinnerVisible$ = new Observable<boolean>();

    activatedRouteMock = {
      snapshot: {
        paramMap: {
          get(param) {
            return null;
          }
        }
      }
    } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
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
            getScrollable() {
              return {
                scrollTop() { },
                scrollTo() { }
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

    it('should set isSpinnerVisible to the value of hvacStandardsFacade.isSpinnerVisible$', fakeAsync(() => {
      component.isSpinnerVisible = false;
      const spinnerSubject = new BehaviorSubject(true);
      hvacFacade.isSpinnerVisible$ = spinnerSubject;

      component.ngOnInit();
      tick(6);

      expect(component.isSpinnerVisible).toBe(true);

      spinnerSubject.next(false);

      tick(6);

      expect(component.isSpinnerVisible).toBe(false);
    }));

    describe('selectedShopId$', () => {
      it('should call hvacStandardsFacade.loadStandards with shopId', () => {
        const testShopId = 'shopId';
        hvacFacade.selectedShopId$ = of(testShopId);
        hvacFacade.loadStandards = (shopId) => { };
        spyOn(hvacFacade, 'loadStandards');

        component.ngOnInit();

        expect(hvacFacade.loadStandards).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadStandards).toHaveBeenCalledWith(testShopId, null);
      });

      it('should call hvacStandardsFacade.loadStandards with projectId if one is defined', () => {
        const testShopId = 'shopId';
        const testProjectId = 'projectId';
        spyOn(activatedRouteMock.snapshot.paramMap, 'get').and.returnValue(testProjectId);
        hvacFacade.selectedShopId$ = of(testShopId);
        hvacFacade.loadStandards = (shopId, projectId) => { };
        spyOn(hvacFacade, 'loadStandards');

        component.ngOnInit();

        expect(hvacFacade.loadStandards).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadStandards).toHaveBeenCalledWith(testShopId, testProjectId)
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

      it('should sort pressureClasses and set selected to false if pressureClasses is defined and is NOT equal to the dataSource pressureClasses', () => {
        const testValue = [{ standardId: 'testId', name: 'testName' }] as Standard[];
        testValue[0].pressureClasses = [
          { pressureClassId: 'pressureClassId2', name: 'pressureClass2' },
          { pressureClassId: 'pressureClassId1', name: 'pressureClass1' },
          { pressureClassId: 'pressureClassId3', name: 'pressureClass3' }
        ];
        testValue[0].pressureClasses[0]['selected'] = true;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        component.standardsDataSource = [
          {
            standardId: 'testId',
            name: 'testName',
            pressureClasses: [
              { pressureClassId: 'pressureClassId1', name: 'pressureClass1' },
              { pressureClassId: 'pressureClassId2', name: 'pressureClass2' },
            ]
          }
        ];

        component.ngOnInit();

        expect(component.standardsDataSource[0].pressureClasses.some(p => p['selected'])).toBe(false);
        expect(component.standardsDataSource[0].pressureClasses.length).toBe(3);
        expect(component.standardsDataSource[0].pressureClasses[0].pressureClassId).toBe('pressureClassId1');
      });

      it('should sort pressureClasses and NOT set selected to false if pressureClasses is defined and IS equal to the dataSource pressureClasses', () => {
        const testValue = [{ standardId: 'testId', name: 'testName' }] as Standard[];
        testValue[0].pressureClasses = [
          { pressureClassId: 'pressureClassId2', name: 'pressureClass2' },
          { pressureClassId: 'pressureClassId1', name: 'pressureClass1' },
          { pressureClassId: 'pressureClassId3', name: 'pressureClass3' }
        ];
        testValue[0].pressureClasses[0]['selected'] = true;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        component.standardsDataSource = [testValue[0]];

        component.ngOnInit();

        expect(component.standardsDataSource[0].pressureClasses[1]['selected']).toBe(true);
        expect(component.standardsDataSource[0].pressureClasses[0].pressureClassId).toBe('pressureClassId1');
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

      it(`should call setSelectedPressureClass if selectedPressureClassItem is truthy and selectedPressureClassItem does not match the standard's pressure class`, () => {
        const setSpy = spyOn(component, 'setSelectedPressureClass');
        const name = 'pressureClassName';
        const pressureClassId = 'pressureClassId';
        const pressureClass = { pressureClassId, name } as PressureClass;
        const testValue = [{ standardId: 'testId', name: 'testName', pressureClasses: [pressureClass] }] as Standard[];
        component.selectedStandardItem = null;
        component.selectedPressureClassItem = { pressureClassId } as PressureClass;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        spyOn(component, 'getSelectedStandard').and.returnValue(testValue[0]);

        component.ngOnInit();

        expect(setSpy).toHaveBeenCalledWith(pressureClassId, true);
      });

      it(`should not call setSelectedPressureClass if selectedPressureClassItem is truthy and selectedPressureClassItem matches the standard's pressure class`, () => {
        const setSpy = spyOn(component, 'setSelectedPressureClass');
        const name = 'pressureClassName';
        const pressureClassId = 'pressureClassId';
        const pressureClass = { pressureClassId, name } as PressureClass;
        const testValue = [{ standardId: 'testId', name: 'testName', pressureClasses: [pressureClass] }] as Standard[];
        component.selectedStandardItem = null;
        component.selectedPressureClassItem = pressureClass;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        spyOn(component, 'getSelectedStandard').and.returnValue(testValue[0]);

        component.ngOnInit();

        expect(setSpy).not.toHaveBeenCalled();
      });

      it(`should not call getSelectedStandard if selectedPressureClassItem is falsy`, () => {
        const getSpy = spyOn(component, 'getSelectedStandard');
        const testValue = [{ standardId: 'testId', name: 'testName' }] as Standard[];
        component.selectedStandardItem = null;
        component.selectedPressureClassItem = null;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);

        component.ngOnInit();

        expect(getSpy).not.toHaveBeenCalled();
      });
    });

    describe('selectedPressureClassId$', () => {
      it('should set the behaviorSubjects if selectedPressureClassId is truthy', () => {
        hvacFacade.selectedPressureClassId$ = of('pressureClassId');
        component.isEditDisabled$.next(false);
        component.isPressureClassSelected$.next(false);
        const editSpy = spyOn(component.isEditDisabled$, 'next');
        const selectedSpy = spyOn(component.isPressureClassSelected$, 'next');
        spyOn(component, 'setSelectedPressureClass');

        component.ngOnInit();

        expect(editSpy).toHaveBeenCalledWith(false);
        expect(selectedSpy).toHaveBeenCalledWith(true);
      });

      it('should set the behaviorSubjects if selectedPressureClassId is falsy', () => {
        hvacFacade.selectedPressureClassId$ = of(null);
        component.isPressureClassSelected$.next(true);
        const selectedSpy = spyOn(component.isPressureClassSelected$, 'next');

        component.ngOnInit();

        expect(selectedSpy).toHaveBeenCalledWith(false);
      });

      it('should call setSelectedPressureClass if selectedPressureClassId is truthy', () => {
        const pressureClassId = 'pressureClassId';
        hvacFacade.selectedPressureClassId$ = of(pressureClassId);
        const setSpy = spyOn(component, 'setSelectedPressureClass');

        component.ngOnInit();

        expect(setSpy).toHaveBeenCalledWith(pressureClassId);
      });
    });
  });

  describe('setToolbarItems', () => {
    describe('edit', () => {
      it('should call editSelectedItem on item clicked', () => {
        const editSpy = spyOn(component, 'editSelectedItem');
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'editAction').itemClicked();
        expect(component.toolbarItems.length).toBe(4);
        expect(editSpy).toHaveBeenCalled();
      });
    });

    describe('delete', () => {
      it('should call deleteSelectedItem on item clicked', () => {
        const deleteSpy = spyOn(component, 'deleteSelectedItem');
        component.setToolbarItems();
        fixture.detectChanges();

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
        const expectedParameters = {};

        const showSpy = spyOn(component.dialog.instance, 'show');
        const dialogParameterManagerSpy = spyOn(component.manageDialogHandler, 'createAddPressureDialog').and.returnValue(expectedParameters);
        component.selectedStandardItem = { standardId: 'standardId' } as Standard;

        component.openAddPressureDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTrue();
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

    describe('openEditPressureClassDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = spyOn(component.dialog.instance, 'show');
        const dialogParameterManagerSpy = spyOn(component.manageDialogHandler, 'createEditPressureDialog').and.returnValue(expectedParameters);
        spyOn(component, 'getSelectedStandard').and.returnValue({ standardId: 'standardId' } as Standard);
        component.selectedPressureClassItem = { pressureClassId: 'pressureClassId' } as PressureClass;

        component.openEditPressureClassDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTrue();
      });
    });
  });

  describe('setPressureClassBreadcrumbs', () => {
    it('should add the standard as the second-to-last breadcrumb and the pressure class as the last breadcrumb', () => {
      const standardId = 'standardId';
      const standardName = 'standard';
      const pressureClassId = 'pressureClassId';
      const pressureClassName = 'pressureClassName';
      const expectedStandardBreadcrumb = { id: standardId, name: standardName };
      const expectedPressureClassBreadcrumb = { id: pressureClassId, name: pressureClassName };
      spyOn(component, 'getSelectedStandard').and.returnValue({ standardId, name: standardName, pressureClasses: [{ pressureClassId, name: pressureClassName }] });

      component.setPressureClassBreadcrumbs(pressureClassId);

      expect(component.breadcrumbs[2]).toEqual(expectedStandardBreadcrumb);
      expect(component.breadcrumbs[3]).toEqual(expectedPressureClassBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(4);
    });
  });

  describe('getSelectedStandard', () => {
    it('should return the selected standard', () => {
      const expectedStandard = { standardId: 'standardId', name: 'standard' } as Standard;
      component.selectedStandardItem = expectedStandard;

      const result = component.getSelectedStandard();

      expect(result).toEqual(expectedStandard);
    });

    it('should return the standard from the standardsDataSource if a selectedPressureClassItem is defined', () => {
      const pressureClass = { pressureClassId: 'pressureClassId' } as PressureClass;
      const expectedStandard = { standardId: 'standardId', name: 'standard', pressureClasses: [pressureClass] } as Standard;
      component.selectedPressureClassItem = pressureClass;
      component.standardsDataSource = [expectedStandard];

      const result = component.getSelectedStandard();

      expect(result).toEqual(expectedStandard);
    });

    it('should return undefined if no standard is selected and no pressure class is selected', () => {
      const result = component.getSelectedStandard();

      expect(result).toBeUndefined();
    });
  });


  describe('setStandardBreadcrumbs', () => {
    it('should add the standard as the last breadcrumb', () => {
      const standardId = 'standardId';
      const standardName = 'standard';
      const expectedBreadcrumb = { id: standardId, name: standardName };

      component.setStandardBreadcrumbs(standardId, standardName);

      expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(3);
    });

    it('should add the standard as the final breadcrumb even if a pressureClass is selected', () => {
      const id = 'standardId';
      const name = 'standard';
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

      component.setStandardBreadcrumbs(id, name);

      expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(3);
    });
  });

  describe('onItemClick', () => {
    let componentStub;
    let standardSpy;

    beforeEach(() => {
      componentStub = { unselectAll() { }, selectItem(data) { } };
      standardSpy = spyOn(component, 'setSelectedStandard');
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

    it('should not call setSelectedStandard when pressureClassId is truthy', () => {
      const event = { itemData: { pressureClassId: 'pressureClass' }, component: componentStub };

      component.onItemClick(event);

      expect(standardSpy).not.toHaveBeenCalled();
    });

    it('should call setSelectedStandard when pressureClassId is falsy', () => {
      const standardId = 'standardId';
      const event = { itemData: { standardId }, component: componentStub };

      component.onItemClick(event);

      expect(standardSpy).toHaveBeenCalledWith(standardId);
    });

    it('should call setSelectedPressureClass when pressureClassId is truthy', () => {
      const pressureClassId = 'pressureClassId';
      const event = { itemData: { pressureClassId }, component: componentStub };

      component.onItemClick(event);

      expect(hvacFacade.setSelectedPressureClass).toHaveBeenCalledWith(pressureClassId);
    });

    it('should not call setSelectedPressureClass when pressureClassId is falsy', () => {
      const event = { itemData: { standardId: 'standardId' }, component: componentStub };

      component.onItemClick(event);

      expect(hvacFacade.setSelectedPressureClass).not.toHaveBeenCalled();
    });
  });

  describe('setSelectedStandard', () => {
    beforeEach(() => {
      component.mepTree = {
        treeView: {
          instance: {
            expandItem(standardId) { },
          }
        }
      } as any;
    });

    it('should not set selectedStandardItem when the selectedStandardItem.standardId and the passed in standardId have the same value', () => {
      const standardId = 'standardId';
      const standard = { standardId } as Standard;
      component.selectedStandardItem = standard;

      component.setSelectedStandard(standardId);

      expect(hvacFacade.loadStandard).not.toHaveBeenCalled();
      expect(component.selectedStandardItem).toBe(standard);
    });

    it('should call hvacFacade.setselectedStandard when selectedStandardItem is undefined and the passed in standardId is defined', () => {
      const standardId = 'standardId';
      component.selectedStandardItem = undefined;

      component.setSelectedStandard(standardId);

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(standardId);
    });

    it('should call hvacFacade.setselectedStandard when selectedStandardItem.standardId has a different value than the passed in standardId', () => {
      const standardId = 'standardId';
      const newStandardId = 'newStandardId';

      component.selectedStandardItem = { standardId } as any;

      component.setSelectedStandard(newStandardId);

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(newStandardId);
    });

    it('should call loadStandard on the facade with the selected standardId', () => {
      const standardId = 'standardId';

      component.setSelectedStandard(standardId);

      expect(hvacFacade.loadStandard).toHaveBeenCalledWith(standardId);
    });
  });

  describe('setSelectedPressureClass', () => {
    beforeEach(() => {
      component.mepTree = {
        treeView: {
          instance: {
            expandItem(standardId) { },
            beginUpdate() { },
            endUpdate() { },
          }
        }
      } as any;
    });
    it('should not set selectedPressureClassItem when the selectedPressureClassItem is undefined and the passed in pressureClassId is undefined', () => {
      component.setSelectedPressureClass(undefined);

      expect(component.selectedPressureClassItem).toBe(undefined);
    });

    it('should not call setPressureClassBreadcrumbs if the passed in pressureClassId is undefined', () => {
      const pressureClassId = undefined;
      const setBreadcrumbsSpy = spyOn(component, 'setPressureClassBreadcrumbs');

      component.setSelectedPressureClass(pressureClassId);

      expect(setBreadcrumbsSpy).not.toHaveBeenCalled();
    });

    it('should not set selectedPressureClassItem when the selectedPressureClassItem.pressureClassId and the passed in pressureClassId have the same value', () => {
      const pressureClassId = 'pressureClassId';
      const pressureClass = { pressureClassId } as PressureClass;
      component.selectedPressureClassItem = pressureClass;
      const setBreadcrumbsSpy = spyOn(component, 'setPressureClassBreadcrumbs');

      component.setSelectedPressureClass(pressureClassId);

      expect(setBreadcrumbsSpy).not.toHaveBeenCalled();
      expect(component.selectedPressureClassItem).toBe(pressureClass);
    });

    it('should set selectedPressureClassItem when selectedPressureClassItem is undefined and the passed in pressureClassId is defined', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = undefined;
      component.standardsDataSource = [
        {
          standardId: 'standardId',
          pressureClasses: [
            { pressureClassId }
          ]
        }
      ] as Standard[];

      component.setSelectedPressureClass(pressureClassId);

      expect(component.selectedPressureClassItem.pressureClassId).toBe(pressureClassId);
    });

    it('should set selectedShape to rectangular when a pressureClass is selected and override is false', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = undefined;
      component.standardsDataSource = [
        {
          standardId: 'standardId',
          pressureClasses: [
            { pressureClassId }
          ]
        }
      ] as Standard[];
      component.pressureClasses = { selectedShape: Shape.Round } as any;

      component.setSelectedPressureClass(pressureClassId);

      expect(component.pressureClasses.selectedShape).toBe(Shape.Rectangular);
    });

    it('should not set selectedShape to rectangular when a pressureClass is selected and override is true', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = undefined;
      component.standardsDataSource = [
        {
          standardId: 'standardId',
          pressureClasses: [
            { pressureClassId }
          ]
        }
      ] as Standard[];
      component.pressureClasses = { selectedShape: Shape.Round } as any;

      component.setSelectedPressureClass(pressureClassId, true);

      expect(component.pressureClasses.selectedShape).toBe(Shape.Round);
    });

    it('should set selectedPressureClassItem when selectedPressureClassItem.pressureClassId has a different value than the passed in pressureClassId', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = { pressureClassId: 'differentPressureClassId' } as PressureClass;
      component.standardsDataSource = [
        {
          standardId: 'standardId',
          pressureClasses: [
            { pressureClassId }
          ]
        }
      ] as Standard[];

      component.setSelectedPressureClass(pressureClassId);

      expect(component.selectedPressureClassItem.pressureClassId).toBe(pressureClassId);
    });

    it('should call setPressureClassBreadcrumbs if the passed in pressureClassId is defined', () => {
      const pressureClassId = 'pressureClassId';
      const setBreadcrumbsSpy = spyOn(component, 'setPressureClassBreadcrumbs');
      component.standardsDataSource = [
        {
          standardId: 'standardId',
          pressureClasses: [
            { pressureClassId }
          ]
        }
      ] as Standard[];

      component.setSelectedPressureClass(pressureClassId);

      expect(setBreadcrumbsSpy).toHaveBeenCalledWith(pressureClassId);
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

  describe('deleteSelectedItem', () => {
    it('should call deleteStandard if isPressureClassSelected$ is falsy', () => {
      const standardId = 'standardId';
      component.isPressureClassSelected$.next(false);
      component.selectedStandardItem = { standardId: standardId } as Standard;
      spyOn(component, 'deleteStandard');

      component.deleteSelectedItem();

      expect(component.deleteStandard).toHaveBeenCalledWith(standardId);
    });

    it('should call deletePressureClass if isPressureClassSelected$ is truthy', () => {
      const pressureClassId = 'pressureClassId';
      component.isPressureClassSelected$.next(true);
      component.selectedPressureClassItem = { pressureClassId: pressureClassId } as PressureClass;
      spyOn(component, 'deletePressureClass');

      component.deleteSelectedItem();

      expect(component.deletePressureClass).toHaveBeenCalledWith(pressureClassId);
    });
  });

  describe('editSelectedItem', () => {
    it('should call editStandard if isPressureClassSelected$ is falsy', () => {
      const standardId = 'standardId';
      component.isPressureClassSelected$.next(false);
      component.selectedStandardItem = { standardId: standardId } as Standard;
      spyOn(component, 'openEditStandardDialog');

      component.editSelectedItem();

      expect(component.openEditStandardDialog).toHaveBeenCalled();
    });

    it('should call editPressureClass if isPressureClassSelected$ is truthy', () => {
      const pressureClassId = 'pressureClassId';
      component.isPressureClassSelected$.next(true);
      component.selectedPressureClassItem = { pressureClassId: pressureClassId } as PressureClass;
      spyOn(component, 'openEditPressureClassDialog');

      component.editSelectedItem();

      expect(component.openEditPressureClassDialog).toHaveBeenCalled();
    });
  });

  describe('deleteStandard', () => {
    const standardId = 'standardId';
    let dialogService;
    beforeEach(() => {
      component.selectedStandardItem = { standardId: standardId } as Standard;
      component.standardsDataSource = [{ standardId: standardId }, { standardId: 'testId' }] as Standard[];
      component.onBreadcrumbSelected = spyOn(component, 'onBreadcrumbSelected');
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

    it('should set isDeleteDisabled$ to true', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isDeleteDisabled$.next(false);

      component.deleteStandard(standardId);

      expect(component.isDeleteDisabled$.value).toBeTrue();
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

    it('should call onBreadcrumbSelected with 1', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deleteStandard(standardId);

      expect(component.onBreadcrumbSelected).toHaveBeenCalledWith(1);
    });

    it('should not call hvacStandardsFacade.deleteStandard if the deletion is not confirmed', () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

      component.deleteStandard(standardId);

      expect(hvacFacade.deleteStandard).not.toHaveBeenCalled();
    });
  });

  describe('deletePressureClass', () => {
    const standardId = 'standardId';
    const pressureClassId = 'pressureClassId';
    let dialogService;
    beforeEach(() => {
      component.selectedStandardItem = { standardId: standardId } as Standard;
      component.standardsDataSource = [{ standardId: standardId, pressureClasses: [{ pressureClassId }] }, { standardId: 'testId' }] as Standard[];
      component.onBreadcrumbSelected = spyOn(component, 'onBreadcrumbSelected');
      dialogService = TestBed.inject(MepDialogService);
      component.mepTree = {
        treeView: {
          instance: {
            unselectItem(standardId) { },
          }
        }
      } as any;
    });

    it('should call hvacStandardsFacade.deletePressureClass with the selected pressure class id', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deletePressureClass(pressureClassId);

      expect(hvacFacade.deletePressureClass).toHaveBeenCalledWith(pressureClassId);
    });

    it('should call set selectedPressureClassItem to undefined', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deletePressureClass(pressureClassId);

      expect(component.selectedPressureClassItem).toBeUndefined();
    });

    it('should set isEditDisabled$ to true', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);

      component.deletePressureClass(pressureClassId);

      expect(component.isEditDisabled$.value).toBeTrue();
    });

    it('should set isDeleteDisabled$ to true', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isDeleteDisabled$.next(false);

      component.deletePressureClass(pressureClassId);

      expect(component.isDeleteDisabled$.value).toBeTrue();
    });

    it('should remove the deleted pressureClass from standardsDataSource', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);
      expect(component.standardsDataSource.length).toEqual(2);
      expect(component.standardsDataSource.find(standard => standard.standardId === standardId).pressureClasses.length).toEqual(1);

      component.deletePressureClass(pressureClassId);

      expect(component.standardsDataSource.find(standard => standard.standardId === standardId).pressureClasses.length).toEqual(0);
      expect(component.standardsDataSource.find(
        standard => standard.standardId === standardId).pressureClasses.find(
          pressureClass => pressureClass.pressureClassId == pressureClassId))
        .toBeUndefined();
    });

    it('should unselect the deleted pressure class', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const unselectSpy = spyOn(component.mepTree.treeView.instance, 'unselectItem');
      component.isEditDisabled$.next(false);

      component.deletePressureClass(pressureClassId);

      expect(unselectSpy).toHaveBeenCalledWith(pressureClassId);
    });

    it('should call onBreadcrumbSelected with 1', () => {
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      component.deletePressureClass(pressureClassId);

      expect(component.onBreadcrumbSelected).toHaveBeenCalledWith(1);
    });

    it('should not call hvacStandardsFacade.deletePressureClass if the deletion is not confirmed', () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });

      component.deletePressureClass(pressureClassId);

      expect(hvacFacade.deletePressureClass).not.toHaveBeenCalled();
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
      expect(component.isEditDisabled$.value).toBeTrue()
      expect(component.isDeleteDisabled$.value).toBeTrue()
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

  describe('tooltips', () => {
    let translocoService: TranslocoService;
    beforeEach(() => {
      translocoService = TestBed.inject(TranslocoService);
    });

    describe('getDeleteItemTooltip', () => {
      it('should set the delete tooltipText$ to deleteDisabledTooltip if the delete button is disabled', () => {
        spyOn(translocoService, 'translate');
        component.isDeleteDisabled$.next(true);

        component.toolbarItems.find((t) => t.template === 'deleteAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.deleteTooltip.deleteDisabledTooltip');
      });

      it('should set the delete tooltipText$ to deletePressureTooltip if a pressure is selected', () => {
        spyOn(translocoService, 'translate');
        component.isPressureClassSelected$.next(true);
        component.isDeleteDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'deleteAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.deleteTooltip.deletePressureTooltip');
      });

      it('should set the delete tooltipText$ to deleteStandardTooltip if a standard is selected', () => {
        spyOn(translocoService, 'translate');
        component.isPressureClassSelected$.next(false);
        component.isDeleteDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'deleteAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.deleteTooltip.deleteStandardTooltip');
      });
    });

    describe('getEditItemTooltip', () => {
      it('should set the edit tooltipText$ to editDisabledTooltip if the edit button is disabled', () => {
        spyOn(translocoService, 'translate');
        component.isEditDisabled$.next(true);

        component.toolbarItems.find((t) => t.template === 'editAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.editTooltip.editDisabledTooltip');
      });

      it('should set the edit tooltipText$ to editPressureTooltip if a pressure is selected', () => {
        spyOn(translocoService, 'translate');
        component.isPressureClassSelected$.next(true);
        component.isEditDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'editAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.editTooltip.editPressureTooltip');
      });

      it('should set the edit tooltipText$ to editStandardTooltip if a standard is selected', () => {
        spyOn(translocoService, 'translate');
        component.isPressureClassSelected$.next(false);
        component.isEditDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'editAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.editTooltip.editStandardTooltip');
      });
    });

    describe('getAddItemTooltip', () => {
      it('should set the add tooltipText$ to addTooltip', () => {
        spyOn(translocoService, 'translate');

        component.ngOnInit();
        component.toolbarItems.find((t) => t.template === 'addAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith('hvacStandards.standards.addTooltip');
      });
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
