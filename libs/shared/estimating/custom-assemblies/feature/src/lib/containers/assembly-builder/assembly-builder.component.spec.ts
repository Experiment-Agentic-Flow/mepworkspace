import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  AssembliesFacade,
  AssembliesService,
  AssetManagerConfig,
  AssetManagerService,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Web3DViewer } from '@technology/web3d';
import { Item } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { NEVER, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssemblyContentSearchComponent } from '../../components/assembly-content-search/assembly-content-search.component';
import { AssemblyDetailsComponent } from '../../components/assembly-details/assembly-details.component';
import { AssemblyBuilderComponent } from './assembly-builder.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;
  let fixture: ComponentFixture<AssemblyBuilderComponent>;
  let assembliesFacade: AssembliesFacade;

  const router: Router = <any>{
    navigate() {},
  };

  beforeEach(() => {
    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.assemblyItems$ = of([]);
    assembliesFacade.isSpinnerVisible$ = of();
    assembliesFacade.selectedAssembly$ = of({ id: '', path: '' } as Assembly);
    assembliesFacade.selectedFolder$ = of({ id: '', path: '' } as AssemblyFolder);
    assembliesFacade.topazItems$ = new Subject<TopazItem[]>();

    const stateServiceStub = {
      selectedCustomerId$: of(''),
      access3DViewer$: of(true),
    } as StateService;

    const assetManager: AssetManagerService = {
      addItem() {
        return of();
      },
      getAssembly() {
        return of();
      },
      getItems() {
        return of([]);
      },
      updateItem() {
        return of();
      },
      deleteItem() {
        return of();
      },
      clearInMemoryDatabase() {},
      createAssembly() {
        return of();
      },
      getViewer() {
        return '<div>viewer<div/>' as any;
      },
      fitGridToView() {
        return Promise.resolve();
      },
      initWeb3d() {
        return null;
      },
      assemblyItemsUpdated() {},
      saveAssembly() {
        return of();
      },
      openAssembly() {
        return of();
      },
      addedItem$: NEVER,
      updatedItems$: [
        {
          id: '1',
          base: 'Count',
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: 'Count',
          quantity: 50,
          topazId: '2topazId',
        },
      ],
      deletedItem$: NEVER,
    } as any;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        AssemblyBuilderComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(AssemblyDetailsComponent),
        MockComponent(AssemblyContentSearchComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: AssetManagerConfig, useFactory: () => assetManager },
        { provide: Router, useFactory: () => router },
      ],
    }).compileComponents();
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
          base: 'Count',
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
    it('should call appendChild', () => {
      initComponent();

      component.viewerParent = {
        nativeElement: {
          appendChild(obj) {},
        } as any,
      } as any;

      component.viewer = new Web3DViewer();

      let viewerParentSpy = spyOn(component.viewerParent.nativeElement, 'appendChild');

      component.add3dViewer();

      expect(viewerParentSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('selectedCustomerId$ subscription', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      initComponent();
      spyOn(component, 'setupBreadCrumb');

      expect(component.currentCustomerId).toEqual('12345');
    });

    it('selectedFolder$ subscription', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      initComponent();
      spyOn(component, 'setupBreadCrumb');

      expect(component.selectedFolderPath).toEqual(expectedAssemblyFolder.path);
    });

    it('should set breadCrumbs to null when selectedFolderPath is null', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedFolder$ = of(null);

      initComponent();
      component.selectedFolderPath = null;

      expect(component.breadCrumbs).toBeNull();
    });

    it('setupBreadCrumb() should set up the folder breadcrumb for current selectedFolderPath', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('1589441609285550');

      const expectedAssemblyFolder = {
        id: '123456',
        path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical/Sewerage_0/Wire_0',
      } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      initComponent();

      expect(component.breadCrumbs.length).toEqual(2);
    });

    it('setupBreadCrumb() empty filtered out folder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('1589441609285550');

      const expectedAssemblyFolder = {
        id: '123456',
        path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical',
      } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      initComponent();

      expect(component.breadCrumbs.length).toEqual(1);
      expect(component.breadCrumbs[0].name).toEqual('');
    });

    it('should initiate viewer', () => {
      const assetManagerService = TestBed.inject(AssetManagerService);
      spyOn(assetManagerService, 'getViewer');

      initComponent();

      expect(component.viewer).not.toBeNull();
    });

    it('should make isAssemblyValid true when assembly has items and name', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedSelectedAssembly = {
        assemblyDescription: 'description',
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          base: 'Count',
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
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedSelectedAssembly = {
        assemblyDescription: 'name',
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          base: 'Count',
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
        const assembliesFacade = TestBed.inject(AssembliesFacade);
        const expectedSelectedAssembly = {
          assemblyDescription: 'name',
          id: '123456',
          path: 'assemblies/Sewerage_0/Pipe_0',
          assetName: 'assetName',
        } as Assembly;

        const assemblyItems = [
          {
            base: 'Count',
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
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedSelectedAssembly = {
        assemblyDescription: 'name',
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'assetName',
      } as Assembly;

      const assemblyItems = [
        {
          base: 'Count',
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
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedAssembly$ = of(null);

      initComponent();

      expect(component.assemblyName).toEqual(undefined);
    });

    it('should subscribe to item update', () => {
      const item: Item = {
        id: '1',
        assemblyItemData: {
          sourceId: '2',
          description: 'itemDescription',
          base: 'Count',
          size: '2',
          measureType: 'Count',
          quantity: 1,
        },
      };

      const topazItems = [
        {
          id: '55',
        },
      ] as TopazItem[];

      const assetManagerService = TestBed.inject(AssetManagerService);
      assetManagerService.updatedItems$ = new Subject<Item[]>();

      initComponent();

      (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next(topazItems);
      (assetManagerService.updatedItems$ as Subject<Item[]>).next([item]);

      expect(assembliesFacade.searchForTopazItems).toHaveBeenCalledWith(['2']);
    });

    it('should have 3DViewer when have access to it', () => {
      const stateService = TestBed.inject(StateService);
      stateService.access3DViewer$ = of(true);

      initComponent();
      expect(component.viewerParent).toBeTruthy();
    });

    it('should NOT have 3DViewer when NOT have access to it', () => {
      const stateService = TestBed.inject(StateService);
      stateService.access3DViewer$ = of(false);

      initComponent();
      expect(component.viewerParent).toBeFalsy();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call clearInMemoryDatabase', () => {
      const assetManagerService = TestBed.inject(AssetManagerService);
      const spy = spyOn(assetManagerService, 'clearInMemoryDatabase');

      initComponent();

      component.ngOnDestroy();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onChangeAssemblyName', () => {
    let assemblyItems: AssemblyItem[];
    beforeEach(() => {
      assemblyItems = [
        {
          base: 'Count',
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
    it('should call  saveAssembly on assembliesFacade when assembly is saved', () => {
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.onSaveAssembly();

      expect(assembliesFacade.saveAssembly).toHaveBeenCalled();
    });
  });

  describe('onCloseAssembly', () => {
    it('should navigate to assemblies', () => {
      initComponent();

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.onCloseAssembly();

      expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
    });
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
});
