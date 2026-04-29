import { PressureClass, Shape, UiStandard } from '@hcworkspace/shared/hvac/standards/model';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxPopupTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HvacStandardsFacade, ShopDcsService } from '@hcworkspace/shared/hvac/standards/data-access';
import { StandardsComponent } from './standards.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ActivatedRoute } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: true,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('StandardsComponent', () => {
  let component: StandardsComponent;
  let fixture: ComponentFixture<StandardsComponent>;
  let hvacFacade: HvacStandardsFacade;
  let projectsFacade: ProjectsFacade;
  let activatedRouteMock: ActivatedRoute;

  beforeEach(waitForAsync(() => {
    hvacFacade = MockService(HvacStandardsFacade);

    hvacFacade.selectedShopId$ = new Observable<string>();
    hvacFacade.selectedStandardId$ = new Observable<string>();
    hvacFacade.selectedPressureClassId$ = new Observable<string>();
    hvacFacade.standards$ = new Observable<UiStandard[]>();
    hvacFacade.isSpinnerVisible$ = new Observable<boolean>();
    hvacFacade.selectedProjectId$ = new Observable<string>();

    projectsFacade = MockService(ProjectsFacade);
    projectsFacade.selectedProject$ = new Observable<any>();

    activatedRouteMock = {
      snapshot: {
        paramMap: {
          get(param) {
            return null;
          },
        },
      },
    } as any;

    const shopDcsService: ShopDcsService = <any>{
      getAllShopStandards() {},
    };

    const translocoServiceStub = MockService(TranslocoService, <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: ShopDcsService, useFactory: () => shopDcsService },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService, { deleteConfirmation() {} } as any),
        },
        provideZoneChangeDetection(),
      ],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule,
        SharedUserInterfaceMepCardModule,
        DxTemplateModule,
        StandardsComponent,
        MepSpinnerDirectiveStub,
      ],
      declarations: [DxPopupTestDoubleComponent],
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
    const name = 'pressureClassName';
    const pressureClassId = 'pressureClassId';
    const pressureClass: PressureClass = { id: pressureClassId, name };

    beforeEach(() => {
      component.mepTree = {
        treeView: {
          instance: {
            selectItem(id) {},
            expandItem(id) {},
            beginUpdate() {},
            endUpdate() {},
            unselectAll() {},
            getScrollable() {
              return {
                scrollTop() {},
                scrollTo() {},
              };
            },
          },
        },
      } as any;
    });
    it('should call hvacStandardsFacade.setSelectedStandard with undefined', () => {
      const id = 'id';
      hvacFacade.selectedStandardId$ = of(id);
      hvacFacade.setSelectedStandard = (id) => {};
      jest.spyOn(hvacFacade, 'setSelectedStandard');

      component.ngOnInit();

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(undefined);
    });

    it('should call setupBreadcrumbs once', () => {
      const breadcrumbsSpy = jest.spyOn(component, 'setupBreadcrumbs');

      component.ngOnInit();

      expect(breadcrumbsSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setToolbarItems once', () => {
      const toolbarSpy = jest.spyOn(component, 'setToolbarItems');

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
      const shopStandards = [{ id: 'ShopStandard 1', name: 'ShopStandard 1' }];
      it('should call hvacStandardsFacade.loadStandards with shopId', () => {
        const testShopId = 'shopId';
        hvacFacade.selectedShopId$ = of(testShopId);
        hvacFacade.loadStandards = (shopId) => {};
        const shopDcsService = TestBed.inject(ShopDcsService);
        jest.spyOn(shopDcsService, 'getAllShopStandards').mockReturnValue(of(shopStandards));
        jest.spyOn(hvacFacade, 'loadStandards');

        component.ngOnInit();

        expect(hvacFacade.loadStandards).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadStandards).toHaveBeenCalledWith(testShopId, null);
      });

      it('should call hvacStandardsFacade.loadStandards with projectId if one is defined', () => {
        const testShopId = 'shopId';
        const testProjectId = 'projectId';
        jest.spyOn(activatedRouteMock.snapshot.paramMap, 'get').mockReturnValue(testProjectId);
        hvacFacade.selectedShopId$ = of(testShopId);
        hvacFacade.loadStandards = (shopId, projectId) => {};
        jest.spyOn(hvacFacade, 'loadStandards');
        const shopDcsService = TestBed.inject(ShopDcsService);
        jest.spyOn(shopDcsService, 'getAllShopStandards').mockReturnValue(of(shopStandards));

        component.ngOnInit();

        expect(hvacFacade.loadStandards).toHaveBeenCalledTimes(1);
        expect(hvacFacade.loadStandards).toHaveBeenCalledWith(testShopId, testProjectId);
      });

      it('should call getAllShopStandards', () => {
        const testShopId = 'shopId';
        const testProjectId = 'projectId';
        jest.spyOn(activatedRouteMock.snapshot.paramMap, 'get').mockReturnValue(testProjectId);
        hvacFacade.selectedShopId$ = of(testShopId);
        hvacFacade.loadStandards = (shopId, projectId) => {};
        jest.spyOn(hvacFacade, 'loadStandards');
        const shopDcsService = TestBed.inject(ShopDcsService);
        jest.spyOn(shopDcsService, 'getAllShopStandards').mockReturnValue(of(shopStandards));
        jest.spyOn(component.isImportDisabled$, 'next');

        component.ngOnInit();

        expect(shopDcsService.getAllShopStandards).toHaveBeenCalledTimes(1);
        expect(shopDcsService.getAllShopStandards).toHaveBeenCalledWith(testShopId);
        expect(component.shopStandardDataSource).toEqual(shopStandards);
        expect(component.isImportDisabled$.next).toHaveBeenCalledWith(false);
      });
    });

    describe('standards$', () => {
      it('should set dataSource to data from hvacStandardsFacade.standards$', () => {
        const testValue = [{ id: 'testId', name: 'testName' }] as UiStandard[];
        testValue[0]['expanded'] = false;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);

        component.ngOnInit();

        expect(component.standardsDataSource).toEqual(testValue);
      });

      it('should set dataSource to data from hvacStandardsFacade.standards$ with expanded standard', () => {
        const testValue = [{ id: 'testId', name: 'testName' }] as UiStandard[];
        testValue[0]['expanded'] = true;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        component.expandedStandards = [testValue[0].id];

        component.ngOnInit();

        expect(component.standardsDataSource).toEqual(testValue);
      });

      test.each([<any>null, []])(
        'should set dataSource to empty array if hvacStandardsFacade.standards$ is empty',
        (standards) => {
          hvacFacade.selectedStandardId$ = of(null);
          hvacFacade.standards$ = of(standards);

          component.ngOnInit();

          expect(component.standardsDataSource).toEqual([]);
          expect(component.selectedPressureClassItem).toBe(undefined);
          expect(component.selectedStandardItem).toBe(undefined);
        }
      );

      it('should sort pressureClasses and set selected to false if pressureClasses is defined and is NOT equal to the dataSource pressureClasses', () => {
        const testValue = [{ id: 'testId', name: 'testName' }] as UiStandard[];
        testValue[0].pressureClasses = [
          { id: 'pressureClassId2', name: 'pressureClass2' },
          { id: 'pressureClassId1', name: 'pressureClass1' },
          { id: 'pressureClassId3', name: 'pressureClass3' },
        ];
        testValue[0].pressureClasses[0]['selected'] = true;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        component.standardsDataSource = [
          {
            id: 'testId',
            name: 'testName',
            pressureClasses: [
              { id: 'pressureClassId1', name: 'pressureClass1' },
              { id: 'pressureClassId2', name: 'pressureClass2' },
            ],
          },
        ];

        component.ngOnInit();

        expect(component.standardsDataSource[0].pressureClasses.some((p) => p['selected'])).toBe(false);
        expect(component.standardsDataSource[0].pressureClasses.length).toBe(3);
        expect(component.standardsDataSource[0].pressureClasses[0].id).toBe('pressureClassId1');
      });

      it('should sort pressureClasses and NOT set selected to false if pressureClasses is defined and IS equal to the dataSource pressureClasses', () => {
        const testValue = [{ id: 'testId', name: 'testName' }] as UiStandard[];
        testValue[0].pressureClasses = [
          { id: 'pressureClassId2', name: 'pressureClass2' },
          { id: 'pressureClassId1', name: 'pressureClass1' },
          { id: 'pressureClassId3', name: 'pressureClass3' },
        ];
        testValue[0].pressureClasses[0]['selected'] = true;
        hvacFacade.selectedStandardId$ = of(null);
        hvacFacade.standards$ = of(testValue);
        component.standardsDataSource = [testValue[0]];

        component.ngOnInit();

        expect(component.standardsDataSource[0].pressureClasses[1]['selected']).toBe(true);
        expect(component.standardsDataSource[0].pressureClasses[0].id).toBe('pressureClassId1');
      });

      it(`should set the selectedStandardItem when the standards list changes and an item is selected, then call the tree's selectItem`, fakeAsync(() => {
        const selectItemSpy = jest.spyOn(component.mepTree.treeView.instance, 'selectItem').mockImplementation();
        const testId = 'testId';
        const testName = 'testName';
        const testValue = [
          { id: testId, name: testName },
          { id: 'testId2', name: 'testName2' },
        ] as UiStandard[];
        hvacFacade.selectedStandardId$ = of(testId);
        hvacFacade.standards$ = of(testValue);
        component.selectedStandardItem = { id: testId, name: 'oldName' } as UiStandard;

        component.ngOnInit();
        tick();

        expect(component.selectedStandardItem.name).toBe(testName);
        expect(selectItemSpy).toHaveBeenCalledWith(testId);
      }));

      it(`should set the selectedStandardItem when the standards list changes and an item is selected, and expand the selected standard if it was already expanded`, fakeAsync(() => {
        const expandItemSpy = jest.spyOn(component.mepTree.treeView.instance, 'expandItem').mockImplementation();
        const testId = 'testId';
        const testName = 'testName';
        const testValue = [
          { id: testId, name: testName },
          { id: 'testId2', name: 'testName2' },
        ] as UiStandard[];
        hvacFacade.selectedStandardId$ = of(testId);
        hvacFacade.standards$ = of(testValue);
        component.selectedStandardItem = { id: testId, name: 'oldName' } as UiStandard;
        component.expandedStandards = [testId];

        component.ngOnInit();
        tick();

        expect(component.selectedStandardItem.name).toBe(testName);
        expect(expandItemSpy).toHaveBeenCalledWith(testId);
      }));

      it(`should call setSelectedPressureClass if selectedPressureClassItem is truthy and selectedPressureClassItem does not match the standard's pressure class`, () => {
        const setSpy = jest.spyOn(component, 'setSelectedPressureClass').mockImplementation();
        const testValue = [{ id: 'testId', name: 'testName', pressureClasses: [pressureClass] }] as UiStandard[];
        component.selectedStandardItem = undefined;
        component.selectedPressureClassItem = { id: 'pressureClassId', name: 'anotherName' } as PressureClass;
        hvacFacade.selectedStandardId$ = of(undefined);
        hvacFacade.standards$ = of(testValue);
        jest.spyOn(component, 'getSelectedStandard').mockReturnValue(testValue[0]);

        component.ngOnInit();

        expect(setSpy).toHaveBeenCalledWith(pressureClassId, true);
        expect(component.selectedStandardItem).toBe(undefined);
      });

      it(`should not call setSelectedPressureClass if selectedPressureClassItem is truthy and selectedPressureClassItem matches the standard's pressure class`, () => {
        const setSpy = jest.spyOn(component, 'setSelectedPressureClass').mockImplementation();
        const testValue = [{ id: 'testId', name: 'testName', pressureClasses: [pressureClass] }] as UiStandard[];
        component.selectedStandardItem = undefined;
        component.selectedPressureClassItem = pressureClass;
        hvacFacade.selectedStandardId$ = of(undefined);
        hvacFacade.standards$ = of(testValue);
        jest.spyOn(component, 'getSelectedStandard').mockReturnValue(testValue[0]);

        component.ngOnInit();

        expect(setSpy).not.toHaveBeenCalled();
      });

      it(`should not call setSelectedPressureClass if selectedPressureClassItem is truthy and standard's pressure class is undefined`, () => {
        const setSpy = jest.spyOn(component, 'setSelectedPressureClass').mockImplementation();
        const testValue = [{ id: 'testId', name: 'testName', pressureClasses: [pressureClass] }] as UiStandard[];
        component.selectedStandardItem = undefined;
        component.selectedPressureClassItem = { id: 'pressureClassId', name: 'pressureClassName' };
        hvacFacade.selectedStandardId$ = of(undefined);
        hvacFacade.standards$ = of(testValue);
        jest.spyOn(component, 'getSelectedStandard').mockReturnValue(null);

        component.ngOnInit();

        expect(setSpy).not.toHaveBeenCalled();
        expect(component.selectedPressureClassItem).toBe(undefined);
      });

      it(`should not call getSelectedStandard if selectedPressureClassItem is falsy`, () => {
        const getSpy = jest.spyOn(component, 'getSelectedStandard').mockImplementation();
        const testValue = [{ id: 'testId', name: 'testName' }] as UiStandard[];
        component.selectedStandardItem = undefined;
        component.selectedPressureClassItem = undefined;
        hvacFacade.selectedStandardId$ = of(undefined);
        hvacFacade.standards$ = of(testValue);

        component.ngOnInit();

        expect(getSpy).not.toHaveBeenCalled();
      });
    });

    describe('selectedPressureClassId$', () => {
      it('should set the behaviorSubjects if selectedPressureClassId is truthy', () => {
        hvacFacade.selectedPressureClassId$ = of(pressureClassId);
        component.isEditDisabled$.next(false);
        component.isPressureClassSelected$.next(false);
        const editSpy = jest.spyOn(component.isEditDisabled$, 'next').mockImplementation();
        const selectedSpy = jest.spyOn(component.isPressureClassSelected$, 'next').mockImplementation();
        jest.spyOn(component, 'setSelectedPressureClass').mockImplementation();

        component.ngOnInit();

        expect(editSpy).toHaveBeenCalledWith(false);
        expect(selectedSpy).toHaveBeenCalledWith(true);
      });

      it('should set the behaviorSubjects if selectedPressureClassId is falsy', () => {
        hvacFacade.selectedPressureClassId$ = of(undefined);
        component.isPressureClassSelected$.next(true);
        const selectedSpy = jest.spyOn(component.isPressureClassSelected$, 'next').mockImplementation();

        component.ngOnInit();

        expect(selectedSpy).toHaveBeenCalledWith(false);
      });

      it('should call setSelectedPressureClass if selectedPressureClassId is truthy', () => {
        hvacFacade.selectedPressureClassId$ = of(pressureClassId);
        const setSpy = jest.spyOn(component, 'setSelectedPressureClass').mockImplementation();

        component.ngOnInit();

        expect(setSpy).toHaveBeenCalledWith(pressureClassId);
      });
    });

    describe('selectedProject$', () => {
      it('should set selectedProjectName to data from projectsFacade.selectedProject$', () => {
        const testValue = { name: 'testName' } as Project;
        projectsFacade.selectedProject$ = of(testValue);

        component.ngOnInit();

        expect(component.selectedProjectName).toBe(testValue.name);
      });
    });
  });

  describe('setToolbarItems', () => {
    describe('edit', () => {
      it('should call editSelectedItem on item clicked', () => {
        const editSpy = jest.spyOn(component, 'editSelectedItem').mockImplementation();
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'editAction').itemClicked();
        expect(component.toolbarItems.length).toBe(5);
        expect(editSpy).toHaveBeenCalled();
      });
    });

    describe('delete', () => {
      it('should call deleteSelectedItem on item clicked', () => {
        const deleteSpy = jest.spyOn(component, 'deleteSelectedItem').mockImplementation();
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'deleteAction').itemClicked();
        expect(component.toolbarItems.length).toBe(5);
        expect(deleteSpy).toHaveBeenCalled();
      });
    });

    describe('add', () => {
      it('should toggle isAddTreeItemPopoverVisible on item clicked', () => {
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'addAction').itemClicked();
        expect(component.toolbarItems.length).toBe(5);
        expect(component.isAddTreeItemPopoverVisible).toBeTruthy();

        component.toolbarItems.find((t) => t.template === 'addAction').itemClicked();
        expect(component.isAddTreeItemPopoverVisible).toBeFalsy();
      });
    });

    describe('import', () => {
      it('should call openImpportStandardDialog on item clicked', () => {
        const importSpy = jest.spyOn(component, 'openImpportStandardDialog').mockImplementation();
        component.setToolbarItems();
        fixture.detectChanges();

        component.toolbarItems.find((t) => t.template === 'customAction').itemClicked();
        expect(component.toolbarItems.length).toBe(5);
        expect(importSpy).toHaveBeenCalled();
      });
    });
  });

  describe('setupBreadcrumbs', () => {
    it('should set the breadcrumbs and defaultBreadcrumbs to have three items: landing, project name and standards', () => {
      component.selectedProjectId = 'DummyProjectId';
      component.selectedProjectName = 'DummyProjectName';

      const expectedBreadcrumbs: Breadcrumb[] = [
        {
          id: 'landingPageBreadcrumb',
          name: 'hvacStandards.navigation.landing',
          path: '/',
        },
        {
          id: 'DummyProjectId',
          name: 'DummyProjectName',
          path: 'projects/',
        },
        {
          id: 'projectStandardsBreadcrumb',
          name: 'hvacStandards.navigation.projectStandards',
        },
      ];
      component.breadcrumbs = [];
      component.defaultBreadcrumbs = [];

      component.setupBreadcrumbs();

      expect(component.breadcrumbs).toEqual(expectedBreadcrumbs);
      expect(component.defaultBreadcrumbs).toEqual(expectedBreadcrumbs);
    });

    it('should set the breadcrumbs and defaultBreadcrumbs to have two items: landing and standards', () => {
      hvacFacade.selectedProjectId$ = of(undefined);

      const expectedBreadcrumbs: Breadcrumb[] = [
        {
          id: 'landingPageBreadcrumb',
          name: 'hvacStandards.navigation.landing',
          path: '/',
        },
        {
          id: 'standardsPageBreadcrumb',
          name: 'hvacStandards.navigation.standards',
        },
      ];
      component.breadcrumbs = [];
      component.defaultBreadcrumbs = [];

      component.setupBreadcrumbs();

      expect(component.breadcrumbs).toEqual(expectedBreadcrumbs);
      expect(component.defaultBreadcrumbs).toEqual(expectedBreadcrumbs);
    });
  });

  describe('dialog', () => {
    beforeEach(() => {
      component.dialog = { instance: { show() {}, hide() {} } } as any;
      component.importDialog = { instance: { show() {}, hide() {} } } as any;
    });

    describe('openAddStandardDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = jest.spyOn(component.dialog.instance, 'show').mockImplementation();
        const dialogParameterManagerSpy = jest
          .spyOn(component.manageDialogHandler, 'createAddStandardDialog')
          .mockReturnValue(expectedParameters);

        component.openAddStandardDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTruthy();
      });
    });

    describe('openAddPressureDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = jest.spyOn(component.dialog.instance, 'show').mockImplementation();
        const dialogParameterManagerSpy = jest
          .spyOn(component.manageDialogHandler, 'createAddPressureDialog')
          .mockReturnValue(expectedParameters);
        component.selectedStandardItem = { id: 'id' } as UiStandard;

        component.openAddPressureDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTruthy();
      });
    });

    describe('openEditStandardDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = jest.spyOn(component.dialog.instance, 'show').mockImplementation();
        const dialogParameterManagerSpy = jest
          .spyOn(component.manageDialogHandler, 'createEditStandardDialog')
          .mockReturnValue(expectedParameters);

        component.openEditStandardDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTruthy();
      });
    });

    describe('openEditPressureClassDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = jest.spyOn(component.dialog.instance, 'show').mockImplementation();
        const dialogParameterManagerSpy = jest
          .spyOn(component.manageDialogHandler, 'createEditPressureDialog')
          .mockReturnValue(expectedParameters);
        jest.spyOn(component, 'getSelectedStandard').mockReturnValue({ id: 'id' } as UiStandard);
        component.selectedPressureClassItem = { id: 'pressureClassId' } as PressureClass;

        component.openEditPressureClassDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isDialogVisible$.value).toBeTruthy();
      });
    });

    describe('openImpportStandardDialog', () => {
      it('should set the expected dialog parameters and show the dialog', () => {
        const expectedParameters = {};

        const showSpy = jest.spyOn(component.importDialog.instance, 'show').mockImplementation();
        const dialogParameterManagerSpy = jest
          .spyOn(component.importDialogHandler, 'createImportDialog')
          .mockReturnValue(expectedParameters);

        component.openImpportStandardDialog();

        expect(showSpy).toHaveBeenCalledTimes(1);
        expect(dialogParameterManagerSpy).toHaveBeenCalledTimes(1);
        expect(component.isImportDialogVisible$.value).toBeTruthy();
      });
    });
  });

  describe('setPressureClassBreadcrumbs', () => {
    it('should add the standard as the second-to-last breadcrumb and the pressure class as the last breadcrumb', () => {
      const id = 'id';
      const standardName = 'standard';
      const pressureClassId = 'pressureClassId';
      const pressureClassName = 'pressureClassName';
      const expectedStandardBreadcrumb = { id: id, name: standardName };
      const expectedPressureClassBreadcrumb = { id: pressureClassId, name: pressureClassName };
      jest
        .spyOn(component, 'getSelectedStandard')
        .mockReturnValue({
          id,
          name: standardName,
          pressureClasses: [{ id: pressureClassId, name: pressureClassName }],
        });

      component.setPressureClassBreadcrumbs(pressureClassId);

      expect(component.breadcrumbs[2]).toEqual(expectedStandardBreadcrumb);
      expect(component.breadcrumbs[3]).toEqual(expectedPressureClassBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(4);
    });
  });

  describe('getSelectedStandard', () => {
    it('should return the selected standard', () => {
      const expectedStandard = { id: 'id', name: 'standard' } as UiStandard;
      component.selectedStandardItem = expectedStandard;

      const result = component.getSelectedStandard();

      expect(result).toEqual(expectedStandard);
    });

    it('should return the standard from the standardsDataSource if a selectedPressureClassItem is defined', () => {
      const pressureClass = { id: 'pressureClassId' } as PressureClass;
      const expectedStandard = { id: 'id', name: 'standard', pressureClasses: [pressureClass] } as UiStandard;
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
      const id = 'id';
      const standardName = 'standard';
      const expectedBreadcrumb = { id: id, name: standardName };

      component.setStandardBreadcrumbs(id, standardName);

      expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(3);
    });

    it('should add the standard as the final breadcrumb even if a pressureClass is selected', () => {
      const id = 'id';
      const name = 'standard';
      const expectedBreadcrumb = { id, name };
      component.breadcrumbs = [
        ...component.defaultBreadcrumbs,
        {
          id: 'test id 1',
          name: 'test name 1',
        },
        {
          id: 'test id 2',
          name: 'test name 2',
        },
      ];

      component.setStandardBreadcrumbs(id, name);

      expect(component.breadcrumbs[2]).toEqual(expectedBreadcrumb);
      expect(component.breadcrumbs.length).toEqual(3);
    });
  });

  describe('onItemClick', () => {
    let componentStub;
    let standardSpy;

    beforeEach(() => {
      componentStub = { unselectAll() {}, selectItem(data) {} };
      standardSpy = jest.spyOn(component, 'setSelectedStandard').mockImplementation();
    });

    it('should re-select the item', fakeAsync(() => {
      const event = { itemData: { id: 'id' }, component: componentStub };

      const unselectSpy = jest.spyOn(event.component, 'unselectAll').mockImplementation();
      const selectSpy = jest.spyOn(event.component, 'selectItem').mockImplementation();

      component.onItemClick(event);
      tick();

      expect(unselectSpy).toHaveBeenCalledTimes(1);
      expect(selectSpy).toHaveBeenCalledWith(event.itemData);
    }));

    it('should call setSelectedStandard when pressureClasses property is truthy', () => {
      const event = { itemData: { id: 'id', pressureClasses: 'pressureClasses' }, component: componentStub };

      component.onItemClick(event);

      expect(standardSpy).toHaveBeenCalledWith(event.itemData.id);
    });

    it('should not call setSelectedStandard when pressureClasses property is falsy', () => {
      const id = 'id';
      const event = { itemData: { id }, component: componentStub };

      component.onItemClick(event);

      expect(standardSpy).not.toHaveBeenCalled();
    });

    it('should not call setSelectedPressureClass when pressureClasses property is truthy', () => {
      const pressureClasses = 'pressureClasses';
      const event = { itemData: { pressureClasses }, component: componentStub };

      jest.spyOn(hvacFacade, 'setSelectedPressureClass').mockImplementation();

      component.onItemClick(event);

      expect(hvacFacade.setSelectedPressureClass).not.toHaveBeenCalled();
    });

    it('should call setSelectedPressureClass when pressureClasses property is falsy', () => {
      const event = { itemData: { id: 'id' }, component: componentStub };
      jest.spyOn(hvacFacade, 'setSelectedPressureClass').mockImplementation();

      component.onItemClick(event);

      expect(hvacFacade.setSelectedPressureClass).toHaveBeenCalledWith(event.itemData.id);
    });
  });

  describe('setSelectedStandard', () => {
    beforeEach(() => {
      component.mepTree = {
        treeView: {
          instance: {
            expandItem(id) {},
          },
        },
      } as any;
    });

    it('should not set selectedStandardItem when the selectedStandardItem.id and the passed in id have the same value', () => {
      const id = 'id';
      const standard = { id } as UiStandard;
      jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation();
      component.selectedStandardItem = standard;

      component.setSelectedStandard(id);

      expect(hvacFacade.loadPressureClasses).not.toHaveBeenCalled();
      expect(component.selectedStandardItem).toBe(standard);
    });

    it('should call hvacFacade.setselectedStandard when selectedStandardItem is undefined and the passed in id is defined', () => {
      const id = 'id';

      jest.spyOn(hvacFacade, 'setSelectedStandard').mockImplementation();
      component.selectedStandardItem = undefined;

      component.setSelectedStandard(id);

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(id);
    });

    it('should call hvacFacade.setselectedStandard when selectedStandardItem.id has a different value than the passed in id', () => {
      const id = 'id';
      const newStandardId = 'newStandardId';
      jest.spyOn(hvacFacade, 'setSelectedStandard').mockImplementation();
      component.selectedStandardItem = { id } as any;

      component.setSelectedStandard(newStandardId);

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(newStandardId);
    });

    it('should call loadStandard on the facade with the selected id', () => {
      const id = 'id';
      jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation();
      component.setSelectedStandard(id);

      expect(hvacFacade.loadPressureClasses).toHaveBeenCalledWith(id);
    });
  });

  describe('setSelectedPressureClass', () => {
    beforeEach(() => {
      component.mepTree = {
        treeView: {
          instance: {
            expandItem(id) {},
            beginUpdate() {},
            endUpdate() {},
          },
        },
      } as any;
    });
    it('should not set selectedPressureClassItem when the selectedPressureClassItem is undefined and the passed in pressureClassId is undefined', () => {
      component.setSelectedPressureClass(undefined);

      expect(component.selectedPressureClassItem).toBe(undefined);
    });

    it('should not call setPressureClassBreadcrumbs if the passed in pressureClassId is undefined', () => {
      const pressureClassId = undefined;
      const setBreadcrumbsSpy = jest.spyOn(component, 'setPressureClassBreadcrumbs').mockImplementation();

      component.setSelectedPressureClass(pressureClassId);

      expect(setBreadcrumbsSpy).not.toHaveBeenCalled();
    });

    it('should not set selectedPressureClassItem when the selectedPressureClassItem.pressureClassId and the passed in pressureClassId have the same value', () => {
      const pressureClassId = 'pressureClassId';
      const pressureClass = { id: pressureClassId } as PressureClass;
      component.selectedPressureClassItem = pressureClass;
      const setBreadcrumbsSpy = jest.spyOn(component, 'setPressureClassBreadcrumbs').mockImplementation();

      component.setSelectedPressureClass(pressureClassId);

      expect(setBreadcrumbsSpy).not.toHaveBeenCalled();
      expect(component.selectedPressureClassItem).toBe(pressureClass);
    });

    it('should set selectedPressureClassItem when selectedPressureClassItem is undefined and the passed in pressureClassId is defined', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = undefined;
      component.standardsDataSource = [
        {
          id: 'id',
          pressureClasses: [{ id: pressureClassId }],
        },
      ] as UiStandard[];

      component.setSelectedPressureClass(pressureClassId);

      expect(component.selectedPressureClassItem.id).toBe(pressureClassId);
    });

    it('should set selectedShape to rectangular when a pressureClass is selected and override is false', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = undefined;
      component.standardsDataSource = [
        {
          id: 'id',
          pressureClasses: [{ id: pressureClassId }],
        },
      ] as UiStandard[];
      component.pressureClasses = { selectedShape: Shape.Round } as any;

      component.setSelectedPressureClass(pressureClassId);

      expect(component.pressureClasses.selectedShape).toBe(Shape.Rectangular);
    });

    it('should not set selectedShape to rectangular when a pressureClass is selected and override is true', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = undefined;
      component.standardsDataSource = [
        {
          id: 'id',
          pressureClasses: [{ id: pressureClassId }],
        },
      ] as UiStandard[];
      component.pressureClasses = { selectedShape: Shape.Round } as any;

      component.setSelectedPressureClass(pressureClassId, true);

      expect(component.pressureClasses.selectedShape).toBe(Shape.Round);
    });

    it('should set selectedPressureClassItem when selectedPressureClassItem.pressureClassId has a different value than the passed in pressureClassId', () => {
      const pressureClassId = 'pressureClassId';
      component.selectedPressureClassItem = { id: 'differentPressureClassId' } as PressureClass;
      component.standardsDataSource = [
        {
          id: 'id',
          pressureClasses: [{ id: pressureClassId }],
        },
      ] as UiStandard[];

      component.setSelectedPressureClass(pressureClassId);

      expect(component.selectedPressureClassItem.id).toBe(pressureClassId);
    });

    it('should call setPressureClassBreadcrumbs if the passed in pressureClassId is defined', () => {
      const pressureClassId = 'pressureClassId';
      const setBreadcrumbsSpy = jest.spyOn(component, 'setPressureClassBreadcrumbs').mockImplementation();
      component.standardsDataSource = [
        {
          id: 'id',
          pressureClasses: [{ id: pressureClassId }],
        },
      ] as UiStandard[];

      component.setSelectedPressureClass(pressureClassId);

      expect(setBreadcrumbsSpy).toHaveBeenCalledWith(pressureClassId);
    });
  });

  describe('onItemExpanded', () => {
    it('should add the item to the expandedStandards if it is not already present', () => {
      const event = { node: { key: 'testId' } };
      component.expandedStandards = ['newTestId'];

      component.onItemExpanded(event);

      expect(component.expandedStandards).toEqual(['newTestId', 'testId']);
    });

    it('should not add the item to the expandedStandards if it is already present', () => {
      const event = { node: { key: 'testId' } };
      component.expandedStandards = ['testId'];

      component.onItemExpanded(event);

      expect(component.expandedStandards).toEqual(['testId']);
    });
  });

  describe('onItemCollapsed', () => {
    it('should remove the item from the expandedStandards if it is present', () => {
      const event = { node: { key: 'testId' } };
      component.expandedStandards = ['oldTestId', 'testId'];

      component.onItemCollapsed(event);

      expect(component.expandedStandards).toEqual(['oldTestId']);
    });

    it('should not change the expandedStandards if the item is not present', () => {
      const event = { node: { key: 'invalidTestId' } };
      component.expandedStandards = ['testId'];

      component.onItemCollapsed(event);

      expect(component.expandedStandards).toEqual(['testId']);
    });
  });

  describe('deleteSelectedItem', () => {
    it('should call deleteStandard if isPressureClassSelected$ is falsy', () => {
      const id = 'id';
      const standard = { id: id } as UiStandard;
      component.isPressureClassSelected$.next(false);
      component.selectedStandardItem = { id: id } as UiStandard;
      jest.spyOn(component, 'deleteStandard').mockImplementation();

      component.deleteSelectedItem();

      expect(component.deleteStandard).toHaveBeenCalledWith(standard);
    });

    it('should call deletePressureClass if isPressureClassSelected$ is truthy', () => {
      const pressureClassId = 'pressureClassId';
      component.isPressureClassSelected$.next(true);
      component.selectedPressureClassItem = { id: pressureClassId } as PressureClass;
      jest.spyOn(component, 'deletePressureClass').mockImplementation();

      component.deleteSelectedItem();

      expect(component.deletePressureClass).toHaveBeenCalledWith(pressureClassId);
    });
  });

  describe('editSelectedItem', () => {
    it('should call editStandard if isPressureClassSelected$ is falsy', () => {
      const id = 'id';
      component.isPressureClassSelected$.next(false);
      component.selectedStandardItem = { id: id } as UiStandard;
      jest.spyOn(component, 'openEditStandardDialog').mockImplementation();

      component.editSelectedItem();

      expect(component.openEditStandardDialog).toHaveBeenCalled();
    });

    it('should call editPressureClass if isPressureClassSelected$ is truthy', () => {
      const pressureClassId = 'pressureClassId';
      component.isPressureClassSelected$.next(true);
      component.selectedPressureClassItem = { id: pressureClassId } as PressureClass;
      jest.spyOn(component, 'openEditPressureClassDialog').mockImplementation();

      component.editSelectedItem();

      expect(component.openEditPressureClassDialog).toHaveBeenCalled();
    });
  });

  describe('deleteStandard', () => {
    const id = 'id';
    const standard = { id: id } as UiStandard;
    let dialogService;
    beforeEach(() => {
      component.selectedStandardItem = standard;
      component.standardsDataSource = [{ id: id }, { id: 'testId' }] as UiStandard[];
      component.onBreadcrumbSelected = jest.fn(); //spyOn(component, 'onBreadcrumbSelected');
      dialogService = TestBed.inject(MepDialogService);
      component.mepTree = {
        treeView: {
          instance: {
            collapseItem(id) {},
            unselectItem(id) {},
          },
        },
      } as any;
    });

    it('should call hvacStandardsFacade.deleteStandard with the selected standard Id', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      jest.spyOn(hvacFacade, 'deleteStandard').mockImplementation();

      component.deleteStandard(standard);

      expect(hvacFacade.deleteStandard).toHaveBeenCalledWith(standard);
    });

    it('should call set selectedStandardItem to undefined', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.deleteStandard(standard);

      expect(component.selectedStandardItem).toBeUndefined();
    });

    it('should set isEditDisabled$ to true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);

      component.deleteStandard(standard);

      expect(component.isEditDisabled$.value).toBeTruthy();
    });

    it('should set isDeleteDisabled$ to true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isDeleteDisabled$.next(false);

      component.deleteStandard(standard);

      expect(component.isDeleteDisabled$.value).toBeTruthy();
    });

    it('should remove the deleted standard from standardsDataSource', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);
      expect(component.standardsDataSource.length).toEqual(2);

      component.deleteStandard(standard);

      expect(component.standardsDataSource.length).toEqual(1);
      expect(component.standardsDataSource.find((x) => x.id == id)).toBeUndefined();
    });

    it('should remove the deleted standard from expandedStandards', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);
      component.expandedStandards = [id, 'testId'];

      expect(component.expandedStandards.length).toEqual(2);

      component.deleteStandard(standard);

      expect(component.expandedStandards.length).toEqual(1);
      expect(component.expandedStandards.find((x) => x.id == id)).toBeUndefined();
    });

    it('should collapse and unselect the deleted standard', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      const collapseSpy = jest.spyOn(component.mepTree.treeView.instance, 'collapseItem');
      const unselectSpy = jest.spyOn(component.mepTree.treeView.instance, 'unselectItem');
      component.isEditDisabled$.next(false);

      component.deleteStandard(standard);

      expect(collapseSpy).toHaveBeenCalledWith(id);
      expect(unselectSpy).toHaveBeenCalledWith(id);
    });

    it('should call onBreadcrumbSelected with 1', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.deleteStandard(standard);

      expect(component.onBreadcrumbSelected).toHaveBeenCalledWith(1);
    });

    it('should not call hvacStandardsFacade.deleteStandard if the deletion is not confirmed', () => {
      const dialogService = TestBed.inject(MepDialogService);
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      jest.spyOn(hvacFacade, 'deleteStandard').mockImplementation();

      component.deleteStandard(standard);

      expect(hvacFacade.deleteStandard).not.toHaveBeenCalled();
    });
  });

  describe('deletePressureClass', () => {
    const standardId = 'id';
    const pressureClassId = 'pressureClassId';
    let dialogService;
    beforeEach(() => {
      component.selectedStandardItem = { id: standardId } as UiStandard;
      component.standardsDataSource = [
        { id: standardId, pressureClasses: [{ id: pressureClassId }] },
        { id: 'testId' },
      ] as UiStandard[];
      component.onBreadcrumbSelected = jest.fn();
      dialogService = TestBed.inject(MepDialogService);
      component.mepTree = {
        treeView: {
          instance: {
            unselectItem(id) {},
          },
        },
      } as any;
    });

    it('should call hvacStandardsFacade.deletePressureClass with the selected pressure class id', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation();
      component.deletePressureClass(pressureClassId);

      expect(hvacFacade.deletePressureClass).toHaveBeenCalledWith(pressureClassId);
    });

    it('should call set selectedPressureClassItem to undefined', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.deletePressureClass(pressureClassId);

      expect(component.selectedPressureClassItem).toBeUndefined();
    });

    it('should set isEditDisabled$ to true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);

      component.deletePressureClass(pressureClassId);

      expect(component.isEditDisabled$.value).toBeTruthy();
    });

    it('should set isDeleteDisabled$ to true', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isDeleteDisabled$.next(false);

      component.deletePressureClass(pressureClassId);

      expect(component.isDeleteDisabled$.value).toBeTruthy();
    });

    it('should remove the deleted pressureClass from standardsDataSource', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.isEditDisabled$.next(false);
      expect(component.standardsDataSource.length).toEqual(2);
      expect(
        component.standardsDataSource.find((standard) => standard.id === standardId).pressureClasses.length
      ).toEqual(1);

      component.deletePressureClass(pressureClassId);

      expect(
        component.standardsDataSource.find((standard) => standard.id === standardId).pressureClasses.length
      ).toEqual(0);
      expect(
        component.standardsDataSource
          .find((standard) => standard.id === standardId)
          .pressureClasses.find((pressureClass) => pressureClass.id == pressureClassId)
      ).toBeUndefined();
    });

    it('should unselect the deleted pressure class', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      const unselectSpy = jest.spyOn(component.mepTree.treeView.instance, 'unselectItem');
      component.isEditDisabled$.next(false);

      component.deletePressureClass(pressureClassId);

      expect(unselectSpy).toHaveBeenCalledWith(pressureClassId);
    });

    it('should call onBreadcrumbSelected with 1', () => {
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

      component.deletePressureClass(pressureClassId);

      expect(component.onBreadcrumbSelected).toHaveBeenCalledWith(1);
    });

    it('should not call hvacStandardsFacade.deletePressureClass if the deletion is not confirmed', () => {
      const dialogService = TestBed.inject(MepDialogService);
      jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation();

      component.deletePressureClass(pressureClassId);

      expect(hvacFacade.deletePressureClass).not.toHaveBeenCalled();
    });
  });

  describe('onBreadcrumbSelected', () => {
    beforeEach(() => {
      component.mepTree = {
        treeView: {
          instance: {
            unselectAll() {},
          },
        },
      } as any;

      component.setupBreadcrumbs();
      component.breadcrumbs = [
        ...component.defaultBreadcrumbs,
        {
          id: 'id',
          name: 'standardName',
        },
        {
          id: 'pressureClassId',
          name: 'pressureClassName',
        },
      ];
    });

    test.each([
      { projectId: null, breadCrumbIndex: 1 },
      { projectId: 'DummyProjectId', breadCrumbIndex: 1 },
    ])('should handle selection of standards root breadcrumb', (scenario) => {
      jest.spyOn(component.mepTree.treeView.instance, 'unselectAll').mockImplementation();
      jest.spyOn(hvacFacade, 'setSelectedStandard').mockImplementation();
      component.isPressureClassSelected$.next(true);
      component.selectedPressureClassItem = 'test' as any;
      component.selectedStandardItem = 'test' as any;
      component.selectedProjectId = scenario.projectId;

      component.onBreadcrumbSelected(scenario.breadCrumbIndex);

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(null);
      expect(component.mepTree.treeView.instance.unselectAll).toHaveBeenCalled();
      expect(component.isPressureClassSelected$.value).toBeFalsy();
      expect(component.isEditDisabled$.value).toBeTruthy();
      expect(component.isDeleteDisabled$.value).toBeTruthy();
      expect(component.selectedPressureClassItem).toBeNull();
      expect(component.selectedStandardItem).toBeNull();
      expect(component.breadcrumbs.length).toEqual(2);
    });

    test.each([
      { projectId: null, breadCrumbIndex: 2 },
      { projectId: 'DummyProjectId', breadCrumbIndex: 3 },
    ])('should handle selection of standard breadcrumb', (scenario) => {
      component.standardsDataSource = [{ id: 'id', name: 'standardName', pressureClasses: [] }];
      jest.spyOn(component, 'onItemClick').mockImplementation();
      component.selectedProjectId = scenario.projectId;

      component.onBreadcrumbSelected(scenario.breadCrumbIndex);

      expect(component.onItemClick).toHaveBeenCalled();
    });

    test.each([
      { projectId: null, breadCrumbIndex: 3 },
      { projectId: 'DummyProjectId', breadCrumbIndex: 4 },
    ])('should not handle selection of pressure class breadcrumb', (scenario) => {
      jest.spyOn(document, 'querySelector').mockClear();
      component.selectedProjectId = scenario.projectId;

      component.onBreadcrumbSelected(scenario.breadCrumbIndex);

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
        jest.spyOn(translocoService, 'translate').mockImplementation();
        component.isDeleteDisabled$.next(true);

        component.toolbarItems.find((t) => t.template === 'deleteAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith(
          'hvacStandards.standards.deleteTooltip.deleteDisabledTooltip'
        );
      });

      it('should set the delete tooltipText$ to deletePressureTooltip if a pressure is selected', () => {
        jest.spyOn(translocoService, 'translate').mockImplementation();
        component.isPressureClassSelected$.next(true);
        component.isDeleteDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'deleteAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith(
          'hvacStandards.standards.deleteTooltip.deletePressureTooltip'
        );
      });

      it('should set the delete tooltipText$ to deleteStandardTooltip if a standard is selected', () => {
        jest.spyOn(translocoService, 'translate').mockImplementation();
        component.isPressureClassSelected$.next(false);
        component.isDeleteDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'deleteAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith(
          'hvacStandards.standards.deleteTooltip.deleteStandardTooltip'
        );
      });
    });

    describe('getEditItemTooltip', () => {
      it('should set the edit tooltipText$ to editDisabledTooltip if the edit button is disabled', () => {
        jest.spyOn(translocoService, 'translate').mockImplementation();
        component.isEditDisabled$.next(true);

        component.toolbarItems.find((t) => t.template === 'editAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith(
          'hvacStandards.standards.editTooltip.editDisabledTooltip'
        );
      });

      it('should set the edit tooltipText$ to editPressureTooltip if a pressure is selected', () => {
        jest.spyOn(translocoService, 'translate').mockImplementation();
        component.isPressureClassSelected$.next(true);
        component.isEditDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'editAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith(
          'hvacStandards.standards.editTooltip.editPressureTooltip'
        );
      });

      it('should set the edit tooltipText$ to editStandardTooltip if a standard is selected', () => {
        jest.spyOn(translocoService, 'translate').mockImplementation();
        component.isPressureClassSelected$.next(false);
        component.isEditDisabled$.next(false);

        component.toolbarItems.find((t) => t.template === 'editAction').tooltipText$.subscribe();

        expect(translocoService.translate).toHaveBeenCalledWith(
          'hvacStandards.standards.editTooltip.editStandardTooltip'
        );
      });
    });

    describe('getAddItemTooltip', () => {
      it('should set the add tooltipText$ to addTooltip', () => {
        jest.spyOn(translocoService, 'translate').mockImplementation();

        component.ngOnInit();
        component.toolbarItems.find((t) => t.template === 'addAction').tooltipText$.subscribe();
      });
    });
  });

  describe('graphic helper functions', () => {
    const testProjectId = 'projectId';

    describe('noProjectStandards', () => {
      it('should return true, undefined standardsDataSource', () => {
        component.selectedProjectId = testProjectId;
        component.standardsDataSource = undefined;

        expect(component.noProjectStandards()).toBeTruthy();
      });

      it('should return true, undefined standardsDataSource', () => {
        component.selectedProjectId = testProjectId;
        component.standardsDataSource = [];

        expect(component.noProjectStandards()).toBeTruthy();
      });

      it('should return false - no selected project id ', () => {
        component.selectedProjectId = undefined;

        expect(component.noProjectStandards()).toBeFalsy();
      });

      it('should return false - standard data source', () => {
        component.selectedProjectId = undefined;
        component.standardsDataSource = [{ id: 'dummyStandardtId', name: 'Dummy Standard', pressureClasses: [] }];

        expect(component.noProjectStandards()).toBeFalsy();
      });
    });

    describe('getHelperGraphicTitle', () => {
      [
        { noProjectStandards: true, selectedProjectId: undefined, expectedValue: 'projectStandard.import.title' },
        { noProjectStandards: false, selectedProjectId: testProjectId, expectedValue: 'projectStandard.select.title' },
        { noProjectStandards: false, selectedProjectId: undefined, expectedValue: 'selectAStandard' },
      ].forEach((scenario) => {
        it(`should return ${scenario.expectedValue}`, () => {
          jest.spyOn(component, 'noProjectStandards').mockReturnValue(scenario.noProjectStandards);
          component.selectedProjectId = scenario.selectedProjectId;

          expect(component.getHelperGraphicTitle()).toEqual(scenario.expectedValue);
        });
      });
    });

    describe('getHelperGraphicBody', () => {
      [
        { noProjectStandards: true, selectedProjectId: undefined, expectedValue: 'projectStandard.import.body' },
        { noProjectStandards: false, selectedProjectId: testProjectId, expectedValue: 'projectStandard.select.body' },
        { noProjectStandards: false, selectedProjectId: undefined, expectedValue: 'noItemsBody' },
      ].forEach((scenario) => {
        it(`should return ${scenario.expectedValue}`, () => {
          jest.spyOn(component, 'noProjectStandards').mockReturnValue(scenario.noProjectStandards);
          component.selectedProjectId = scenario.selectedProjectId;

          expect(component.getHelperGraphicBody()).toEqual(scenario.expectedValue);
        });
      });
    });

    describe('getHelperGraphicHeight', () => {
      [
        { noProjectStandards: true, selectedProjectId: undefined, expectedValue: 'height-no-project-standards' },
        {
          noProjectStandards: false,
          selectedProjectId: testProjectId,
          expectedValue: 'height-select-project-standard',
        },
        { noProjectStandards: false, selectedProjectId: undefined, expectedValue: 'height-select-standard' },
      ].forEach((scenario) => {
        it(`should return ${scenario.expectedValue}`, () => {
          jest.spyOn(component, 'noProjectStandards').mockReturnValue(scenario.noProjectStandards);
          component.selectedProjectId = scenario.selectedProjectId;

          expect(component.getHelperGraphicHeight()).toEqual(scenario.expectedValue);
        });
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should call hvacStandardsFacade.setSelectedStandard with undefined', () => {
      const id = 'id';
      hvacFacade.selectedStandardId$ = of(id);
      jest.spyOn(hvacFacade, 'setSelectedStandard').mockImplementation();

      component.ngOnDestroy();

      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledTimes(1);
      expect(hvacFacade.setSelectedStandard).toHaveBeenCalledWith(undefined);
    });
  });
});
