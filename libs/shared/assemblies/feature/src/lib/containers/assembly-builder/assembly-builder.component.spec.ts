import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AssembliesFacade,
  AssembliesService,
  AssetManagerConfig,
  AssetManagerService,
} from '@hcworkspace/shared/assemblies/data-access';
import { Assembly, AssemblyFolder, AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { AssemblyBuilderComponent } from './assembly-builder.component';

describe('AssemblyBuilderComponent', () => {
  beforeEach(() => {
    const assembliesFacadeStub = {
      selectedFolder$: of({ id: '', path: '' } as AssemblyFolder),
      selectedAssembly$: of({ id: '', path: '' } as Assembly),
      assemblyItems$: of([]),
      saveAssembly: {},
    } as AssembliesFacade;

    const stateServiceStub = {
      selectedCustomerId$: of(''),
    } as StateService;

    const assetManager: IAssetManager = {
      addItem() {
        return '';
      },
      getAssembly() {},
      getItems() {
        return [];
      },
      updateAssemblyName() {},
      updateItem() {},
      getItem() {
        return null;
      },
      deleteItem() {},
      clearInMemoryDatabase() {},
      createAssembly() {
        return of(true);
      },
      getViewer() {
        return '<div>viewer<div/>';
      },
      fitGridToView() {},
      initWeb3d() {
        return null;
      },
      init() {},
    } as any;

    TestBed.configureTestingModule({
      declarations: [AssemblyBuilderComponent, MockComponent(MepBreadcrumbComponent)],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: AssetManagerConfig, useFactory: () => assetManager },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit a validateAssembly event if details in the assembly grid have changed', () => {
    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValidateAssembly(true);

    expect(component.isAssemblyValid).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('selectedCustomerId$ subscription', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'setupBreadCrumb');

      component.ngOnInit();

      expect(component.currentCustomerId).toEqual('12345');
    });

    it('selectedFolder$ subscription', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'setupBreadCrumb');

      component.ngOnInit();

      expect(component.selectedFolderPath).toEqual(expectedAssemblyFolder.path);
    });

    it('should set breadCrumbs to null when selectedFolderPath is null', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedFolder$ = of(null);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      component.selectedFolderPath = null;

      component.ngOnInit();

      expect(component.breadCrumbs).toBeNull();
    });

    it('setupBreadCrumb() should set up the folder breadcrumb for current selectedFolderPath', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('1589441609285550');

      const expectedAssemblyFolder = {
        id: '123456',
        path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Sewerage_0/Pipe_0',
      } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.breadCrumbs.length).toEqual(2);
    });

    it('setupBreadCrumb() empty filtered out folder', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of('1589441609285550');

      const expectedAssemblyFolder = {
        id: '123456',
        path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies',
      } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.breadCrumbs.length).toEqual(1);
      expect(component.breadCrumbs[0].name).toEqual('');
    });

    it('should initiate viewer', () => {
      const assetManagerService = TestBed.inject(AssetManagerService);
      spyOn(assetManagerService, 'getViewer');
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.viewer).not.toBeNull();
    });

    it('should make isAssemblyValid true when assembly has items and name', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedSelectedAssembly = {
        assemblyDescription: 'description',
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
      } as Assembly;
      const assemblyItems = [
        {
          itemDescription: 'description',
          size: 'size',
          base: 'base',
          quantity: 2,
          price: 1,
          labor: 4,
          priceLaborUnit: 1,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.isAssemblyValid).toBeTruthy();
    });

    it('should set assemblyName if an assembly is selected', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedSelectedAssembly = {
        assemblyDescription: 'name',
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
      } as Assembly;
      const assemblyItems = [
        {
          itemDescription: 'description',
          size: 'size',
          base: 'base',
          quantity: 2,
          price: 1,
          labor: 4,
          priceLaborUnit: 1,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.assemblyName).toEqual(expectedSelectedAssembly.assemblyDescription);
    });

    it('should not set assemblyName if no  assembly is selected', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedAssembly$ = of(null);
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.assemblyName).toEqual(undefined);
    });
  });

  describe('onAddAssemblyName', () => {
    it('should set isAssemblyValid on true if the assembly has items added', () => {
      const assemblyName = 'name';
      const assemblyItems: AssemblyItem[] = [
        {
          itemDescription: 'description',
          size: 'size',
          base: 'base',
          quantity: 2,
          price: 1,
          labor: 4,
          priceLaborUnit: 1,
          id: '1',
        } as AssemblyItem,
      ];
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.assemblyItems = assemblyItems;

      component.onAddAssemblyName(assemblyName);

      expect(component.isAssemblyValid).toBeTruthy();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    it('should set isAssemblyValid on true if the assembly has no items and an item has been added', () => {
      const assemblyName = 'name';
      const assemblyItems: AssemblyItem[] = [];
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.assemblyItems = assemblyItems;
      component.isRowInserted = true;

      component.onAddAssemblyName(assemblyName);

      expect(component.isAssemblyValid).toBeTruthy();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    it('should set isAssemblyValid on false if the assembly has no items and no item has been added', () => {
      const assemblyName = 'name';
      const assemblyItems: AssemblyItem[] = [];
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.assemblyItems = assemblyItems;
      component.isRowInserted = false;

      component.onAddAssemblyName(assemblyName);

      expect(component.isAssemblyValid).toBeFalsy();
      expect(component.assemblyName).toEqual(assemblyName);
    });
  });

  describe('onRowInserted', () => {
    it('should set onRowInserted on true if an item has been added', () => {
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowInserted(true);

      expect(component.isRowInserted).toBeTruthy();
    });

    it('should set isAssemblyValid on true if a name has been added for the assembly', () => {
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.assemblyName = 'name';

      component.onRowInserted(true);

      expect(component.isAssemblyValid).toBeTruthy();
    });

    it('should set isAssemblyValid on false if no name has been added for the assembly', () => {
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onRowInserted(true);

      expect(component.isAssemblyValid).toBeFalsy();
    });
  });

  describe('onSaveAssembly', () => {
    it('should call  saveAssembly on assembliesFacade when assembly is saved', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const spyAssemblyFacade = spyOn(assembliesFacade, 'saveAssembly');
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.onSaveAssembly();

      expect(spyAssemblyFacade).toHaveBeenCalled();
    });
  });
});
