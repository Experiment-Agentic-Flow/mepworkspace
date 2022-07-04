import { AssembliesFacade } from './../../../../../data-access/src/lib/+state/assemblies.facade';
import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { AssemblyDetailsGridComponent } from './assembly-details-grid.component';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';

describe('AssemblyDetailsGridComponent', () => {
  let component: AssemblyDetailsGridComponent;
  let fixture: ComponentFixture<AssemblyDetailsGridComponent>;

  const mockGridOptions = {
    columns: [{ dataField: 'itemDescription' }, { dataField: 'size' }],
    toolbarOptions: {} as any,
  } as MEPGridOptions;
  const gridConfigStub = MockService(AssemblyDetailsGridConfig, {
    getGridOptions: () => mockGridOptions,
  });
  const activatedRouteMock = {
    paramMap: of({
      get: () => {},
    }),
  } as any;

  const assembliesFacadeStub = {
    get assemblyItems$() {
      return of();
    },
    loadAssemblyItems() { return of([]);},
    getAssembly(){  return of();}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssemblyDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyDetailsGridConfig, useFactory: () => gridConfigStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the editing mode to cell', () => {
      fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set wordWrapEnabled on true', () => {
      fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.wordWrapEnabled).toEqual(true);
    });

    it('should set scrolling options', () => {
      fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    });

    it('should show row selector to select the row', () => {
      fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.selection.showRowSelector).toEqual(true);
    });

    it('should validate the row', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.onRowValidating).toBeDefined();
    });
  });
  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const translocoService = TestBed.inject<TranslocoService>(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('noDataText').and.returnValue('noData');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);
      const contentReadyEventArgs = {
        component: {
          element: () => grid,
        },
      } as any;

      const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(noDataSpan.innerText).toEqual('noData');
    }));

    it('should not show the no data text when grid have items', () => {
      const grid = document.createElement('div');
      const contentReadyEventArgs = {
        component: {
          element: () => grid,
        },
      } as any;

      const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(grid.innerHTML).toEqual('');
    });
  });

  describe('Window Resize', () => {
    it('should prepare no data text on window resize', fakeAsync(() => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoService, 'translate');
      translateSpy.withArgs('noDataText').and.returnValue('noDataText');
      translateSpy.and.callThrough();

      const grid = document.createElement('div');
      const noDataSpan = document.createElement('span');
      noDataSpan.className = 'dx-datagrid-nodata';
      grid.append(noDataSpan);

      const fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.mepGrid.dxGrid = {
        instance: {
          element: () => grid,
        },
      } as any;

      window.dispatchEvent(new Event('resize'));
      tick(100);

      expect(noDataSpan.innerText).toEqual('noDataText');
    }));
  });

  it('should emit a validateAssembly event if a row has changed', () => {
    const event = {
      isValid: false,
    };
    const spy = spyOn(component.validateAssembly, 'emit');

    component.onRowValidating(event);

    expect(spy).toHaveBeenCalled();
  });

  it(`should call 'AssembliesFacade.loadAssemblyItems' when selectedAssemblyId is not null`, () => {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    const serviceSpy = TestBed.inject(AssembliesFacade);
    const calculatePriceAndLaborSpy = spyOn(serviceSpy, 'loadAssemblyItems');

    const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
    spyOnProperty(assembliesFacade, 'assemblyItems$').and.returnValue(of([
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Length',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
    ]));

    const activatedRouteSub = TestBed.inject(ActivatedRoute) as any;
    activatedRouteSub.paramMap = of({
      get: () => '2',
    } as any);

    fixture.detectChanges();

    expect(component.selectedAssemblyId).toEqual('2');
    expect(calculatePriceAndLaborSpy).toHaveBeenCalledTimes(1);
  });

  it(`should not call 'service.getAssemblyItems' when selectedAssemblyId is null`, () => {
    fixture = TestBed.createComponent(AssemblyDetailsGridComponent);
    component = fixture.componentInstance;
    const serviceSpy = TestBed.inject(AssembliesFacade);
    const calculatePriceAndLaborSpy = spyOn(serviceSpy, 'loadAssemblyItems');
    const activatedRouteSub = TestBed.inject(ActivatedRoute) as any;
    activatedRouteSub.paramMap = of({
      get: () => null,
    } as any);

    fixture.detectChanges();

    expect(component.selectedAssemblyId).toBeNull();
    expect(calculatePriceAndLaborSpy).toHaveBeenCalledTimes(0);
  });
});
