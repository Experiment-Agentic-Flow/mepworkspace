import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AllBomsGridComponent } from './all-boms-grid.component';
import { ProcurementPage } from '@hcworkspace/sxui/orders/model';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { AllBomsGridConfig } from './configuration/all-boms-grid-config';
import { BomService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { EMPTY, Subject, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';
import { AllBomsGridColumnDefinition } from './configuration/all-boms-grid-column-definition';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BomsService } from '../../services/boms.services';

describe('AllBomsGridComponent', () => {
  let component: AllBomsGridComponent;
  let fixture: ComponentFixture<AllBomsGridComponent>;
  let mockBoms: ProcurementPage<BomModel>;
  let selectedBom: BomModel;

  beforeEach(waitForAsync(() => {
    const mockGridOptions = () => ({
      height: '500px',
      editing: {},
      columns: [{}] as any,
      dataSource: [],
    });

    const gridConfigFactoryStub = MockService(AllBomsGridConfig, {
      getGridOptions: () => mockGridOptions(),
    });

    const gridColumnDefinitionStub = MockService(AllBomsGridColumnDefinition, {
      bomName: {
        dataField: 'bomName',
      },
      projectName: {
        dataField: 'projectName',
      },
      lastUpdatedDate: {
        dataField: 'lastUpdatedDate',
      },
    });

    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      isLoadBomsFailure$: EMPTY,
      selectedBom$: EMPTY,
      boms$: EMPTY,
      loadBoms: () => {},
      refreshBoms: () => {},
    });

    const bomsServiceStub = {
      loadAllBoms: () => {},
    };

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    selectedBom = {
      id: 'id-1',
      projectId: 'project-id',
      name: 'name',
      description: 'description',
      applicationName: 'application-name',
      createDate: new Date(),
      createdBy: 'createdBy',
      lastUpdatedDate: new Date(),
    };

    const mockBom1 = {
      id: 'id-1',
      projectId: 'project-id',
      name: 'name',
      description: 'description',
      applicationName: 'application-name',
      createDate: new Date(),
      createdBy: 'createdBy',
      lastUpdatedDate: new Date(),
    } as BomModel;

    const mockBom2 = {
      id: 'id-2',
      projectId: 'project-id',
      name: 'name',
      description: 'description',
      applicationName: 'application-name',
      createDate: new Date(),
      createdBy: 'createdBy',
      lastUpdatedDate: new Date(),
    } as BomModel;

    mockBoms = {
      items: [mockBom1, mockBom2],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    } as ProcurementPage<BomModel>;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [AllBomsGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: AllBomsGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
        { provide: AllBomsGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provice: BomService, useFactory: () => bomsServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AllBomsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);

    transloco.translateObject = jasmine
      .createSpy('translateObject')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('100%');
    });

    it('should set the width to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    });

    it('should set the selection to multiple', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.selection.mode).toEqual('multiple');
    });
  });

  describe('LoadBoms', () => {
    let projectsFacade: SxuiProjectsFacade;
    let toastService: MepToastService;
    let isLoadBomsFailure: Subject<any>;
    let bomsService: BomsService;

    beforeEach(() => {
      isLoadBomsFailure = new Subject();

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'refreshBoms');
      spyOn(projectsFacade, 'loadBoms');

      projectsFacade.isLoadBomsFailure$ = isLoadBomsFailure.asObservable();

      bomsService = TestBed.inject(BomsService);
      spyOn(bomsService, 'loadAllBoms');

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      fixture = TestBed.createComponent(AllBomsGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should populate grid with data received from server and stop spinner', fakeAsync(() => {
      projectsFacade.selectedBom$ = of(selectedBom);
      projectsFacade.boms$ = of(mockBoms);

      component.setupDataSource();
      tick(100);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual([mockBoms.items[1]]);
      expect(component.isBusy).toEqual(false);
    }));

    it('should display No Data text when no one bom was found', fakeAsync(() => {
      mockTranslateObject('procurementProjects.projectDetails.bomListGrid.noData', 'No Data');
      projectsFacade.boms$ = of({ items: [] } as ProcurementPage<BomModel>);

      component.setupDataSource();
      tick(100);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual([]);
      expect(mepGrid.gridOptions.noDataText).toEqual('No Data');
      expect(component.isBusy).toEqual(false);
    }));

    it('should display No Data text when load boms operation failed', fakeAsync(() => {
      mockTranslateObject('procurementProjects.projectDetails.bomListGrid.noData', 'No Data');
      projectsFacade.bom$ = of(undefined);

      component.setupDataSource();
      isLoadBomsFailure.next(true);
      tick(100);

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.dataSource).toEqual([]);
      expect(mepGrid.gridOptions.noDataText).toEqual('No Data');
      expect(component.isBusy).toEqual(false);
    }));

    it('should display a toast error message when load boms operation failed', fakeAsync(() => {
      mockTranslateObject('procurementProjects.loadBomsFailure', 'Failed to load boms');

      component.setupDataSource();
      isLoadBomsFailure.next(true);
      tick(100);

      expect(toastService.error).toHaveBeenCalledWith('Failed to load boms');
      expect(component.isBusy).toEqual(false);
    }));
  });

  describe('OnSelectionChanged', () => {
    it('should call the selectedBoms function with selectedRows', () => {
      const fixture = TestBed.createComponent(AllBomsGridComponent);
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      const selectedBomStub = spyOn(projectsFacade, 'selectedBoms');
      const event = {
        selectedRowsData: [
          { id: '1', name: 'Name1' },
          { id: '2', name: 'Name2' },
        ],
      } as any;
      fixture.detectChanges();
      component.onSelectionChanged(event);

      expect(selectedBomStub).toHaveBeenCalledWith(event.selectedRowsData);
    });

    it('should call the selectedBoms function with empty array when no one items was selected', () => {
      const fixture = TestBed.createComponent(AllBomsGridComponent);
      const component = fixture.componentInstance;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      const selectedBomStub = spyOn(projectsFacade, 'selectedBoms');
      fixture.detectChanges();
      component.onSelectionChanged(undefined);

      expect(selectedBomStub).toHaveBeenCalledWith([]);
    });
  });

  describe('onEditorPreparing', () => {
    it('should set right id for textBox search field of grid', () => {
      const fixture = TestBed.createComponent(AllBomsGridComponent);
      const component = fixture.componentInstance;
      const event = {
        index: 0,
        parentType: 'filterRow',
        editorName: 'dxTextBox',
      } as any;

      fixture.detectChanges();
      component.onEditorPreparing(event);

      expect(event.editorOptions.inputAttr.id).toEqual('bomNameSearchField');
    });

    it('should set right id for dataBox search field of grid', () => {
      const fixture = TestBed.createComponent(AllBomsGridComponent);
      const component = fixture.componentInstance;
      const event = {
        index: 2,
        parentType: 'filterRow',
        editorName: 'dxDateBox',
      } as any;

      fixture.detectChanges();
      component.onEditorPreparing(event);

      expect(event.editorOptions.inputAttr.id).toEqual('lastUpdateSearchField');
    });
  });
});
