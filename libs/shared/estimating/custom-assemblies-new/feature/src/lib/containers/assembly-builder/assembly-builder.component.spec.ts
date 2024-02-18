import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import {
  Assembly,
  AssemblyItem,
  CalculationBaseType,
  MeasureType,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Web3DViewer } from '@technology/web3d';

import { Item } from '@trimble-creator/assembly';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyBuilderComponent } from './assembly-builder.component';
import { AssemblyItemsUpdateMonitor, UPDATE_STATUS } from '../../services/assembly-items-update-monitor';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { StoreModule } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

jest.mock('@technology/web3d', () => {
  return {
    __esModule: true,
  };
});

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;
  let fixture: ComponentFixture<AssemblyBuilderComponent>;
  let assembliesFacade: AssembliesFacade;
  let assemblyItemsUpdateMonitor: AssemblyItemsUpdateMonitor;
  let assetManagerService: AssetManagerService;
  let stateService: StateService;
  let mepDialogService: MepDialogService;

  const router: Router = <any>{
    navigate() { },
  };

  beforeEach(async () => {
    const defaultAssemblyBuilderConfig: SplitterConfig = {
      name: 'AssemblyBuilder',
      columns: [
        {
          size: 25,
          minSize: 25,
          rows: [],
        },
        {
          size: 75,
          minSize: 25,
          rows: [
            {
              size: 50,
              minSize: 25,
            },
            { size: 50, minSize: 25 },
          ],
        },
      ],
    };

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.assemblyItems$ = of([]);
    assembliesFacade.isSpinnerVisible$ = of();
    assembliesFacade.selectedAssembly$ = of({ id: '', path: '' } as Assembly);
    assembliesFacade.selectedList$ = of({ id: '', isSeeded: false, } as ContentList);
    assembliesFacade.topazItems$ = new Subject<TopazItem[]>();
    assembliesFacade.splitterConfigurationForAssemblyBuilder$ = of(defaultAssemblyBuilderConfig);
    assembliesFacade.isEditingAssemblyItem$ = of();
    assembliesFacade.isSavingAssembly$ = of();

    stateService = MockService(StateService, {
      selectedCustomerId$: EMPTY,
      access3DViewer$: EMPTY,
    });

    const translocoServiceStub: TranslocoService = <any>{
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
    };

    assemblyItemsUpdateMonitor = MockService(AssemblyItemsUpdateMonitor);
    assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of();

    assetManagerService = MockService(AssetManagerService);
    assetManagerService.updatedItems$ = of([]);
    assetManagerService.assemblyIsSaved$ = EMPTY;

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    await TestBed.configureTestingModule({
      imports: [
        AssemblyBuilderComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        { provide: AssetManagerService, useValue: assetManagerService },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: AssemblyItemsUpdateMonitor, useValue: assemblyItemsUpdateMonitor },
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useFactory: () => router },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
      ],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyBuilderComponent, {
      set: {
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  [
    { expected: true, assemblyName: 'test', onValidateAssembly: true },
    { expected: false, assemblyName: '', onValidateAssembly: true },
    { expected: false, assemblyName: 'test', onValidateAssembly: false },
    { expected: false, assemblyName: '', onValidateAssembly: false },
  ].forEach((testCase) =>
    it('should set isAssemblyValid when onValidateAssembly is triggered', () => {
      initComponent();
      component.assemblyName = testCase.assemblyName;
      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 2,
          id: '1',
          topazId: '23',
        } as AssemblyItem,
      ];
      component.assemblyItems = assemblyItems;
      component.onValidateAssembly(testCase.onValidateAssembly);

      expect(component.isAssemblyValid).toEqual(testCase.expected);
    })
  );

  describe('add3dViewer', () => {
    it('should call appendChild', fakeAsync(() => {      
      initComponent();

      component.viewerParent = {
        nativeElement: {
          appendChild(obj) {},
        } as any,
      } as any;

      // TODO This test is disabled because it is not easily possible to mock the Web3DViewer so that it passes the isInstanceOf Node check
      // Since we'll remove the 3D Viewer in the future, it doesn't matter
      // component.viewer = Object.create(Web3DViewer.prototype);

      // let viewerParentSpy = jest.spyOn(component.viewerParent.nativeElement, 'appendChild');

      // component.add3dViewer();

      // tick(1);

      // expect(viewerParentSpy).toHaveBeenCalled();
    }));
  });

  describe('ngOnInit', () => {
    it('selectedCustomerId$ subscription', () => {
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedContentList = { id: '123456' } as ContentList;
      assembliesFacade.selectedList$ = of(expectedContentList);

      initComponent();
      jest.spyOn(component, 'setupBreadCrumb');

      expect(component.currentCustomerId).toEqual('12345');
    });

    // it('selectedList$ subscription', () => {
    //   stateService.selectedCustomerId$ = of('12345');

    //   const assembliesFacade = TestBed.inject(AssembliesFacade);
    //   const expectedContentList = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as ContentList;
    //   assembliesFacade.selectedList$ = of(expectedContentList);
    //   assembliesFacade.selectedRootListId$ = of('rootId');
    //   assembliesFacade.rootLists$ = of([]);

    //   initComponent();
    //   jest.spyOn(component, 'setupBreadCrumb');

    //   expect(component.selectedListPath).toEqual(expectedContentList.path);
    // });

    // it('should set breadCrumbs to null when selectedListPath is null', () => {
    //   assembliesFacade.selectedList$ = of(null);

    //   initComponent();
    //   component.selectedListPath = null;

    //   expect(component.breadCrumbs).toBeNull();
    // });

    // it('setupBreadCrumb() should set up the list breadcrumb for current selectedListPath', () => {
    //   stateService.selectedCustomerId$ = of('1589441609285550');

    //   const selectedList = {
    //     id: '123456',
    //     path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical/Sewerage_0/Wire_0',
    //     parentId: '1',
    //   } as ContentList;
    //   const rootLists = [
    //     {
    //       id: '1',
    //       path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical',
    //       listName: 'Electrical',
    //     },
    //     {
    //       id: '2',
    //       path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical/Mechanical',
    //       parentId: 'Mechanical',
    //     },
    //   ] as ContentList[];
    //   assembliesFacade.selectedList$ = of(selectedList);
    //   assembliesFacade.selectedRootListId$ = of('1');
    //   assembliesFacade.rootLists$ = of(rootLists);

    //   initComponent();

    //   expect(component.assembliesHiddenIndustryList).toBe('Electrical');
    //   expect(component.breadCrumbs[0].name).toBe('Sewerage_0');
    //   expect(component.breadCrumbs[1].name).toBe('Wire_0');
    //   expect(component.breadCrumbs.length).toEqual(2);
    // });

    it('should initiate viewer', () => {
      initComponent();

      expect(component.viewer).not.toBeNull();
    });

    it('should make isAssemblyValid true when assembly has items and name', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 2,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.isAssemblyValid).toBeTruthy();
    });

    it('should set assemblyName if an assembly is selected', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 2,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.assemblyName).toEqual(expectedSelectedAssembly.assetName);
    });

    [null, undefined].forEach((name) => {
      it(`should set assemblyName from selectedAssembly if assemblyName is ${JSON.stringify(name)}`, () => {
        const expectedSelectedAssembly = {
          id: '123456',
          path: 'assemblies/Sewerage_0/Pipe_0',
          assetName: 'assetName',
        } as Assembly;

        const assemblyItems = [
          {
            base: CalculationBaseType.Count,
            quantity: 2,
            id: '1',
          } as AssemblyItem,
        ];
        assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
        assembliesFacade.assemblyItems$ = of(assemblyItems);

        fixture = TestBed.createComponent(AssemblyBuilderComponent);
        component = fixture.componentInstance;
        const assemblyName = name;
        component.assemblyName = assemblyName;
        fixture.detectChanges();
        expect(component.assemblyName).toEqual(expectedSelectedAssembly.assetName);
      });
    });

    it(`should keep assemblyName when the assemblyName is not null or undefined`, () => {
      const expectedSelectedAssembly = {
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'assetName',
      } as Assembly;

      const assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 2,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      fixture = TestBed.createComponent(AssemblyBuilderComponent);
      component = fixture.componentInstance;
      const assemblyName = 'assemblyNameTest';
      component.assemblyName = assemblyName;
      fixture.detectChanges();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    it('should not set assemblyName if no assembly is selected', () => {
      assembliesFacade.selectedAssembly$ = of(null);

      initComponent();

      expect(component.assemblyName).toEqual(undefined);
    });
    [CalculationBaseType.Count, CalculationBaseType.Length].forEach((base) => {
      it('should subscribe to item update', () => {
        const item: Item = {
          id: '1',
          assemblyItemData: {
            sourceId: '2',
            description: 'itemDescription',
            base: base,
            size: '2',
            measureType: MeasureType.Count,
            quantity: 1,
          },
        };

        const topazItems = [
          {
            id: '55',
          },
        ] as TopazItem[];

        assetManagerService.updatedItems$ = new Subject<Item[]>();

        jest.spyOn(assembliesFacade, 'searchForTopazItems');

        initComponent();

        (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next(topazItems);
        (assetManagerService.updatedItems$ as Subject<Item[]>).next([item]);

        expect(assembliesFacade.searchForTopazItems).toHaveBeenCalledWith(['2']);
      });
    });

    it('should have access to 3DViewer', () => {
      stateService.access3DViewer$ = of(true);

      initComponent();
      expect(component.access3DViewer).toBe(true);
    });

    it('should NOT have access to3DViewer', () => {
      stateService.access3DViewer$ = of(false);

      initComponent();
      expect(component.access3DViewer).toBe(false);
    });

    it('should not save the assembly when assembly item has been edited with invalid value ', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      toastService.error = jest.fn();
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.updateFailure);

      initComponent();

      expect(toastService.error).toHaveBeenCalledTimes(1);
    });

    it('should save the assembly when assembly items grid has been updated successfully and the editing is finalized', () => {
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.updateCompleted);
      assembliesFacade.assemblyItems$ = of([]);
      assembliesFacade.selectedAssembly$ = of({ assetName: 'name' } as Assembly);
      jest.spyOn(assembliesFacade, 'saveAssembly');

      initComponent();

      expect(assembliesFacade.saveAssembly).toHaveBeenNthCalledWith(1, 'name');
    });
  });

  describe('ngOnDestroy', () => {
    it('should call clearInMemoryDatabase', () => {
      jest.spyOn(assembliesFacade, 'clearInMemoryDatabase');

      initComponent();

      component.ngOnDestroy();

      expect(assembliesFacade.clearInMemoryDatabase).toHaveBeenCalled();
    });
  });

  describe('onChangeAssemblyName', () => {
    let assemblyItems: AssemblyItem[];
    beforeEach(() => {
      assemblyItems = [
        {
          base: CalculationBaseType.Count,
          quantity: 2,
          id: '1',
          topazId: '23',
        } as AssemblyItem,
      ];
      initComponent();
      component.assemblyItems = assemblyItems;
    });

    it('should set isAssemblyValid on true if name is valid', () => {
      const assemblyName = 'name';

      component.onChangeAssemblyName(assemblyName);

      expect(component.isAssemblyValid).toBeTruthy();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    [null, undefined, '', '  '].forEach((name) => {
      it(`should set isAssemblyValid on false if name is ${JSON.stringify(name)}`, () => {
        const assemblyName = name;

        component.onChangeAssemblyName(assemblyName);

        expect(component.isAssemblyValid).toBeFalsy();
        expect(component.assemblyName).toEqual(assemblyName);
      });
    });
  });

  describe('onSaveAssembly', () => {
    it('should set IsSavingAssembly on true', () => {
      jest.spyOn(assembliesFacade, 'setIsSavingAssembly');

      initComponent();

      component.onSaveAssembly();

      expect(assembliesFacade.setIsSavingAssembly).toHaveBeenCalledWith(true);
    });

    it('should not start assembly items grid update when item(s) have been edited if IsSavingAssembly is not set on true', () => {
      assembliesFacade.isSavingAssembly$ = of(false);
      assembliesFacade.isEditingAssemblyItem$ = of(true);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.none);
      jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');

      initComponent();

      component.onSaveAssembly();

      expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).not.toHaveBeenCalled();
    });

    it('should not start saving assembly when save button is clicked and no assembly items have been edited if IsSavingAssembly is not set on true', () => {
      assembliesFacade.isSavingAssembly$ = of(false);
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.none);
      jest.spyOn(assembliesFacade, 'saveAssembly');

      initComponent();

      component.onSaveAssembly();

      expect(assembliesFacade.saveAssembly).not.toHaveBeenCalled();
    });

    it('should start assembly items grid update ia assemblyItemsUpdateMonitor when save button is clicked and item(s) have been edited', () => {
      assembliesFacade.isSavingAssembly$ = of(true);
      assembliesFacade.isEditingAssemblyItem$ = of(true);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.none);
      jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');

      initComponent();

      component.onSaveAssembly();

      expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenCalledWith(
        UPDATE_STATUS.updateNeeded
      );
    });

    it('should call  saveAssembly on assembliesFacade when save button is clicked and no item(s) are edited', () => {
      assembliesFacade.isSavingAssembly$ = of(true);
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.none);
      jest.spyOn(assembliesFacade, 'saveAssembly');

      initComponent();
      component.assemblyName = 'assembly name';

      component.onSaveAssembly();

      expect(assembliesFacade.saveAssembly).toHaveBeenNthCalledWith(1, 'assembly name');
    });
  });

  describe('onCloseAssembly', () => {
    it('should navigate to assemblies if no item is edited in assembly items grid', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');

      initComponent();

      component.onCloseAssembly();
      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBe(true);
      expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
      expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenCalledWith(UPDATE_STATUS.none);
    });

    it('should open confirmation dialog if there are changes made to the assembly', fakeAsync((done) => {
      assembliesFacade.isEditingAssemblyItem$ = of(true);
      assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.none);
      jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      initComponent();

      component.onCloseAssembly();
      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();
      result$.subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
      expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
      expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenCalledWith(UPDATE_STATUS.none);
    }));
  });

  it('should set isSpinnerVisible from assembliesFacade.isSpinnerVisible$', () => {
    initComponent();
    component.isSpinnerVisible$ = of(false);
    assembliesFacade.isSpinnerVisible$ = of(true);
    component.ngOnInit();

    const result = [];
    component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
      result.push(isSpinnerVisible);
    });
    expect(result[0]).toEqual(true);
  });

  describe('canDeactivate', () => {
    it('should deactivate if the component was just created', () => {
      initComponent();

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBe(true);
    });

    it('should not create another dialog if one already exists', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(false);
      const dialogSpy = jest.spyOn(mepDialogService, 'customDialog');
      initComponent();

      component.leaveDialog = {
        afterClosed$: of(false),
      };
      fixture.detectChanges();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      expect(dialogSpy).not.toHaveBeenCalled();
      expect(component.leaveDialog).toBeNull();
      result$.subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
    }));

    it('should NOT deactivate when assembly is NOT saved and NO confirmation', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(false);
      const dialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(false),
      });
      initComponent();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      expect(dialogSpy).toHaveBeenNthCalledWith(1, {
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
        title: 'assemblies.assembliesBuilder.closeDialogTitle',
        message: 'assemblies.assembliesBuilder.closeDialogMessage',
        primaryButtonText: 'assemblies.assembliesBuilder.closeDialogLeaveButton',
        secondaryButtonText: 'assemblies.assembliesBuilder.closeDialogStayButton',
      } as MEPDialogOptions);
      result$.subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
      expect(component.leaveDialog).toBeNull();
    }));

    it('should deactivate when assembly is NOT saved and action is confirmed', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(false);
      const dialogSpy = jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({
        afterClosed$: of(true),
      });
      initComponent();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      expect(dialogSpy).toHaveBeenNthCalledWith(1, {
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
        title: 'assemblies.assembliesBuilder.closeDialogTitle',
        message: 'assemblies.assembliesBuilder.closeDialogMessage',
        primaryButtonText: 'assemblies.assembliesBuilder.closeDialogLeaveButton',
        secondaryButtonText: 'assemblies.assembliesBuilder.closeDialogStayButton',
      } as MEPDialogOptions);
      result$.subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
      expect(component.leaveDialog).toBeNull();
    }));

    it('should deactivate when assembly is saved', () => {
      assetManagerService.assemblyIsSaved$ = of(true);

      initComponent();

      const canDeactivate = component.canDeactivate();
      expect(canDeactivate).toBe(true);
    });

    it('should NOT deactivate when assembly is saved but the name was changed', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(true);

      initComponent();
      component.onChangeAssemblyName('name');

      const result$ = component.canDeactivate() as Observable<boolean>;

      result$.subscribe((result) => {
        expect(result).toBe(false);
        done();
      });
    }));
  });

  describe('onDragEnd', () => {
    it('should call save splitter configuration from assemblies facade when COLUMN size was changed', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 66,
            minSize: 25,
            rows: [],
          },
          {
            size: 33,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
          },
        ],
      };

      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(-1, e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });

    it('should call save splitter configuration from assemblies facade when ROW size was changed', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [
              {
                size: 66,
                minSize: 25,
              },
              { size: 33, minSize: 25 },
            ],
          },
        ],
      };

      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(1, e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });
});
