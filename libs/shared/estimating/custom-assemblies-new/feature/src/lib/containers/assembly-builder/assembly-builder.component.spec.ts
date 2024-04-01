import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ItemSourceType,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import {
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyBuilderComponent } from './assembly-builder.component';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { StoreModule } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

jest.mock('@technology/web3d', () => {
  return {
    __esModule: true,
  };
});

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;
  let fixture: ComponentFixture<AssemblyBuilderComponent>;
  let assembliesFacade: AssembliesFacade;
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
    assembliesFacade.trackingAssemblyItems$ = of([]);
    assembliesFacade.lists$ = of([]);
    assembliesFacade.isSpinnerVisible$ = of();
    assembliesFacade.selectedAssembly$ = of({ id: '' } as Assembly);
    assembliesFacade.selectedList$ = of({ id: '', isSeeded: false, } as ContentList);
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
        { provide: AssembliesFacade, useValue: assembliesFacade },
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
          id: '1', source: ItemSourceType.Topaz, sourceId: '23',
          labor: 1, price: 3, hasMateria3DImage: true, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, quantity: 2
        } as AssemblyItemUi,
      ];
      component.assemblyItems = assemblyItems;
      component.onValidateAssembly(testCase.onValidateAssembly);

      expect(component.isAssemblyValid).toEqual(testCase.expected);
    })
  );

  describe('ngOnInit', () => {
    it('selectedCustomerId$ subscription', () => {
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedContentList = { id: '123456' } as ContentList;
      assembliesFacade.selectedList$ = of(expectedContentList);

      initComponent();
      jest.spyOn(component, 'setupBreadCrumbs');

      expect(component.currentCustomerId).toEqual('12345');
    });

   
    it('should make isAssemblyValid true when assembly has items and name', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          id: '1', quantity: 2, source: ItemSourceType.Topaz, sourceId: '23',
          labor: 1, price: 3, hasMateria3DImage: true, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, 
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.isAssemblyValid).toBeTruthy();
    });

    it('should set assemblyName if an assembly is selected', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          id: '1', quantity: 2, source: ItemSourceType.Topaz, sourceId: '23',
          labor: 1, price: 3, hasMateria3DImage: true, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, 
        } as AssemblyItemUi,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.assemblyName).toEqual(expectedSelectedAssembly.description);
    });

    [null, undefined].forEach((name) => {
      it(`should set assemblyName from selectedAssembly if assemblyName is ${JSON.stringify(name)}`, () => {
        const expectedSelectedAssembly = {
          id: '123456',
          description: 'description',
        } as Assembly;

        const assemblyItems = [
          {
            id: '1', quantity: 2, source: ItemSourceType.Topaz, sourceId: '23',
            labor: 1, price: 3, hasMateria3DImage: true, size: '1/2',
            itemDescription: 'description', calculationBase: CalculationBaseType.Count, 
          } as AssemblyItemUi,
        ];
        assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
        assembliesFacade.assemblyItems$ = of(assemblyItems);

        fixture = TestBed.createComponent(AssemblyBuilderComponent);
        component = fixture.componentInstance;
        const assemblyName = name;
        component.assemblyName = assemblyName;
        fixture.detectChanges();
        expect(component.assemblyName).toEqual(expectedSelectedAssembly.description);
      });
    });

    it(`should keep assemblyName when the assemblyName is not null or undefined`, () => {
      const expectedSelectedAssembly = {
        id: '123456',
        description: 'description',
      } as Assembly;

      const assemblyItems = [
        {
          id: '1', quantity: 2, source: ItemSourceType.Topaz, sourceId: '23',
          labor: 1, price: 3, hasMateria3DImage: true, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, 
        } as AssemblyItemUi,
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

    // [CalculationBaseType.Count, CalculationBaseType.Length].forEach((base) => {
    //   it('should subscribe to item update', () => {
    //     const topazItems = [
    //       {
    //         id: '55',
    //       },
    //     ] as TopazItem[];

    //     jest.spyOn(assembliesFacade, 'searchForTopazItems');

    //     initComponent();

    //     (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next(topazItems);

    //     expect(assembliesFacade.searchForTopazItems).toHaveBeenCalledWith(['2']);
    //   });
    // });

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

      initComponent();

      expect(toastService.error).toHaveBeenCalledTimes(1);
    });

    it('should save the assembly when assembly items grid has been updated successfully and the editing is finalized', () => {
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      assembliesFacade.assemblyItems$ = of([]);
      assembliesFacade.selectedAssembly$ = of({ description: 'name' } as Assembly);
      jest.spyOn(assembliesFacade, 'saveAssembly');

      initComponent();

      expect(assembliesFacade.saveAssembly).toHaveBeenNthCalledWith(1, 'name', []);
    });
  });

  describe('setupBreadCrumbs', () => {
    it('should set up the breadcrumbs correctly', () => {
      const selectedList = { id: '1', parentId: '2', description: 'Selected List' } as ContentList;
      const parentList1 = { id: '2', parentId: '3', description: 'Parent List 1' } as ContentList;
      const parentList2 = { id: '3', parentId: null, description: 'Parent List 2' } as ContentList;
      const lists = [selectedList, parentList1, parentList2];

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.lists$ = of(lists);

      initComponent();
      component.setupBreadCrumbs();

      expect(component.breadCrumbs).toEqual([
        { name: 'Parent List 2', path: null },
        { name: 'Parent List 1', path: null },
        { name: 'Selected List', path: null }
      ]);
    });

    it('should set up the breadcrumbs correctly when selectedList has no parent', () => {
      const selectedList = { id: '1', parentId: null, description: 'Selected List' } as ContentList;
      const lists = [selectedList];
      
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.lists$ = of(lists);

      initComponent();
      component.setupBreadCrumbs();

      expect(component.breadCrumbs).toEqual([
        { name: 'Selected List', path: null }
      ]);
    });

    it('should set up the breadcrumbs correctly when parentList is not found', () => {
      const selectedList = { id: '1', parentId: '2', description: 'Selected List' } as ContentList;
      const lists = [selectedList];
      
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedList$ = of(selectedList);
      assembliesFacade.lists$ = of(lists);

      initComponent();
      component.setupBreadCrumbs();

      expect(component.breadCrumbs).toEqual([
        { name: 'Selected List', path: null }
      ]);
    });
  });

  describe('onChangeAssemblyName', () => {
    let assemblyItems: AssemblyItemUi[];
    beforeEach(() => {
      assemblyItems = [
        {
          id: '1', quantity: 2, source: ItemSourceType.Topaz, sourceId: '23',
          labor: 1, price: 3, hasMateria3DImage: true, size: '1/2',
          itemDescription: 'description', calculationBase: CalculationBaseType.Count, 
        } as AssemblyItemUi,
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

      initComponent();

      component.onSaveAssembly();
    });

    it('should not start saving assembly when save button is clicked and no assembly items have been edited if IsSavingAssembly is not set on true', () => {
      assembliesFacade.isSavingAssembly$ = of(false);
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      jest.spyOn(assembliesFacade, 'saveAssembly');

      initComponent();

      component.onSaveAssembly();

      expect(assembliesFacade.saveAssembly).not.toHaveBeenCalled();
    });

    it('should start assembly items grid update ia assemblyItemsUpdateMonitor when save button is clicked and item(s) have been edited', () => {
      assembliesFacade.isSavingAssembly$ = of(true);
      assembliesFacade.isEditingAssemblyItem$ = of(true);

      initComponent();

      component.onSaveAssembly();
    });

    it('should call  saveAssembly on assembliesFacade when save button is clicked and no item(s) are edited', () => {
      assembliesFacade.isSavingAssembly$ = of(true);
      assembliesFacade.isEditingAssemblyItem$ = of(false);
      jest.spyOn(assembliesFacade, 'saveAssembly');

      initComponent();
      component.assemblyName = 'assembly name';

      component.onSaveAssembly();

      expect(assembliesFacade.saveAssembly).toHaveBeenNthCalledWith(1, 'assembly name', []);
    });
  });

  describe('onSaveAssembly', () => {
    it('should set isSavingAssembly to true and call saveAssembly method if isSavingAssembly is true', () => {
      initComponent();
      const assemblyName = 'Test Assembly';
      const assemblyItems = [
        {
          id: '1',
          quantity: 2,
          source: ItemSourceType.Topaz,
          sourceId: '23',
          labor: 1,
          price: 3,
          hasMateria3DImage: true,
          size: '1/2',
          itemDescription: 'description',
          calculationBase: CalculationBaseType.Count,
        } as AssemblyItemUi,
      ];
      component.assemblyName = assemblyName;
      component.assemblyItems = assemblyItems;
      assembliesFacade.isSavingAssembly$ = of(true);


      const setIsSavingAssemblySpy = spyOn(assembliesFacade, 'setIsSavingAssembly');
      const saveAssemblySpy = spyOn(assembliesFacade, 'saveAssembly');

      component.onSaveAssembly();

      expect(setIsSavingAssemblySpy).toHaveBeenCalledWith(true);
      expect(saveAssemblySpy).toHaveBeenCalledWith(assemblyName, assemblyItems);
    });

    it('should not call saveAssembly method if isSavingAssembly is false', () => {
      initComponent();
      assembliesFacade.isSavingAssembly$ = of(false);

      const setIsSavingAssemblySpy = spyOn(assembliesFacade, 'setIsSavingAssembly');
      const saveAssemblySpy = spyOn(assembliesFacade, 'saveAssembly');

      component.onSaveAssembly();

      expect(setIsSavingAssemblySpy).toHaveBeenCalledWith(true);
      expect(saveAssemblySpy).not.toHaveBeenCalled();
    });
  });

  describe('onCloseAssembly', () => {
    // it('should navigate to assemblies if no item is edited in assembly items grid', () => {
    //   const router = TestBed.inject(Router);
    //   const routerSpy = jest.spyOn(router, 'navigate');
    //   jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');

    //   initComponent();

    //   component.onCloseAssembly();
    //   const canDeactivate = component.canDeactivate();

    //   expect(canDeactivate).toBe(true);
    //   expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
    //   expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenCalledWith(UPDATE_STATUS.none);
    // });

    // it('should open confirmation dialog if there are changes made to the assembly', fakeAsync((done) => {
    //   assembliesFacade.isEditingAssemblyItem$ = of(true);
    //   assemblyItemsUpdateMonitor.updateStatusAssemblyItemsGrid$ = of(UPDATE_STATUS.none);
    //   jest.spyOn(assemblyItemsUpdateMonitor, 'setUpdateStatusAssemblyItemsGrid');
    //   const router = TestBed.inject(Router);
    //   const routerSpy = jest.spyOn(router, 'navigate');

    //   initComponent();

    //   component.onCloseAssembly();
    //   const result$ = component.canDeactivate() as Observable<boolean>;
    //   flush();
    //   result$.subscribe((result) => {
    //     expect(result).toBe(false);
    //     done();
    //   });
    //   expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
    //   expect(assemblyItemsUpdateMonitor.setUpdateStatusAssemblyItemsGrid).toHaveBeenCalledWith(UPDATE_STATUS.none);
    // }));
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
