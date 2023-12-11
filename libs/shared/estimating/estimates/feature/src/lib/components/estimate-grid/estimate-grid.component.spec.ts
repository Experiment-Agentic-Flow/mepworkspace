import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem, MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateGridComponent } from './estimate-grid.component';

describe('EstimateGridComponent', () => {
  let component: EstimateGridComponent;
  let fixture: ComponentFixture<EstimateGridComponent>;
  let dialogService: MepDialogService;
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    dialogService = MockService(MepDialogService);
    //spyOnAllFunctions(dialogService);

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [EstimateGridComponent, MockComponent(MEPGridComponent), MockComponent(MepToolbarComponent)],
      providers: [
        { provide: MepDialogService, useValue: dialogService },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(EstimateGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set toolbarItems', () => {
      const toolbarItems = [
        {
          id: 'createEstimate',
          showPopupOnClick: false,
          template: 'createAction',
          location: 'after',
          text: 'en.mepEstimates.estimates.createEstimate',
        } as MEPToolbarItem,
      ];

      expect(createComponent().toolbarItems[0]).toEqual(jasmine.objectContaining(toolbarItems[0]));
    });
  });

  describe('ngOnChanges', () => {
    it('should set gridOptions.dataSource', () => {
      const estimates = [
        {
          id: '1',
          name: 'test',
        },
      ];

      const simpleChanges: SimpleChanges = {
        dataSource: new SimpleChange([], estimates, false),
      };

      createComponent().gridOptions = {} as any;
      component.ngOnChanges(simpleChanges);

      expect(component.gridOptions.dataSource).toBeDefined();
      expect(component.hasEstimates).toBeTrue();
    });

    it('should set gridOptions', () => {
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };

      createComponent();
      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      component.ngOnChanges(simpleChanges);

      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.remoteOperations).toBeFalse();
      expect(component.gridOptions.editing.mode).toEqual('cell');
      expect(component.gridOptions.paging.pageSize).toEqual(100);
      expect(component.gridOptions.toolbarOptions.visible).toBeTrue();
      expect(component.gridOptions.toolbarOptions.elementAttr).toEqual({ id: 'estimateGridToolbar' });
      expect(component.gridOptions.toolbarOptions.items.length).toEqual(4);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          id: 'copyEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'customAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          id: 'deleteEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'deleteAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          id: 'editEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'editAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[3]).toEqual(
        jasmine.objectContaining({
          id: 'createEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'createAction',
          text: 'en.mepEstimates.estimates.createEstimate',
        })
      );
    });

    it('should set hideCreateEstimateButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideCreateEstimateButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideCreateEstimateButton$.getValue()).toBeFalse();
    });

    it('should set hideCopyEstimateButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideCopyEstimateButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideCopyEstimateButton$.getValue()).toBeFalse();
    });

    it('should set hideEditEstimateButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideEditEstimateButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideEditEstimateButton$.getValue()).toBeFalse();
    });
  });

  describe('copyEstimate', () => {
    it('should call copyEstimateEvent', () => {
      createComponent();

      const copyEstimateEventSpy = spyOn(component.copyEstimateEvent, 'next');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set copy estimate action on grid
      component.ngOnChanges(simpleChanges);

      component.gridOptions.toolbarOptions.items[0].itemClicked({} as MEPToolbarItem);

      expect(copyEstimateEventSpy).toHaveBeenCalled();
    });
  });

  describe('deleteEstimate', () => {
    it('should call dialogService.openConfirmationDialog estimatesFacade.deleteEstimate on confirmation ', fakeAsync(() => {
      createComponent();

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and delete actions on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;
      //select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      const deleteConfirmationSpy = spyOn(dialogService, 'deleteConfirmation').and.returnValue({
        afterClosed$: of(true),
      });

      //click on delete button
      component.gridOptions.toolbarOptions.items[1].itemClicked({} as MEPToolbarItem);

      expect(deleteConfirmationSpy).toHaveBeenCalled();
      expect(estimatesFacade.deleteEstimate).toHaveBeenCalledWith(estimate.id);
    }));

    it('should call dialogService.openConfirmationDialog but not estimatesFacade.deleteEstimate on cancel ', fakeAsync(() => {
      createComponent();

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and delete actions on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;
      //select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      const deleteConfirmationSpy = spyOn(dialogService, 'deleteConfirmation').and.returnValue({
        afterClosed$: of(false),
      });

      //click on delete button
      component.gridOptions.toolbarOptions.items[1].itemClicked({} as MEPToolbarItem);

      expect(deleteConfirmationSpy).toHaveBeenCalled();
      expect(estimatesFacade.deleteEstimate).not.toHaveBeenCalled();
    }));
  });

  describe('editEstimate', () => {
    it('should call editEstimateEvent', () => {
      createComponent();

      const editEstimateEventSpy = spyOn(component.editEstimateEvent, 'next');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and edit estimate actions on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;
      //select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      component.gridOptions.toolbarOptions.items[2].itemClicked({} as MEPToolbarItem);

      expect(editEstimateEventSpy).toHaveBeenCalledWith(estimate);
    });
  });

  describe('createEstimate', () => {
    it('should call createEstimateEvent', () => {
      createComponent();

      const createEstimateEventSpy = spyOn(component.createEstimateEvent, 'next');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set create estimate action on grid
      component.ngOnChanges(simpleChanges);

      component.gridOptions.toolbarOptions.items[3].itemClicked({} as MEPToolbarItem);

      expect(createEstimateEventSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it('should enable copy, edit and delete buttons if there is a selection', () => {
      createComponent();

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and delete actions on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;
      //select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalse();
      });
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalse();
      });
      component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalse();
      });
    });

    it('should disable copy, edit and delete buttons if there is no selection', () => {
      createComponent();

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and delete actions on grid
      component.ngOnChanges(simpleChanges);

      //select an estimate
      component.gridOptions.onSelectionChanged({} as any);

      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toBeTrue();
      });
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disable) => {
        expect(disable).toBeTrue();
      });
      component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disable) => {
        expect(disable).toBeTrue();
      });
    });
  });

  describe('onRowDblClick', () => {
    it('should call rowDoubleClickEvent', () => {
      createComponent();

      const rowDoubleClickEventSpy = spyOn(component.rowDoubleClickEvent, 'emit');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set row double click action on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;

      component.gridOptions.onRowDblClick({ data: estimate } as any);

      expect(rowDoubleClickEventSpy).toHaveBeenCalledWith(estimate);
      expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith(estimate.id);
    });
  });

  describe('copyTooltip', () => {
    it('should set tooltipText for the copy button if there is a selection', () => {
      createComponent();

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and delete actions on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;
      //select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('en.mepEstimates.estimates.copyButtonTooltip');
      });
    });

    it('should set disabledCopyButtonTooltip for the copy button if there is no selection', () => {
      createComponent();

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and delete actions on grid
      component.ngOnChanges(simpleChanges);

      //select an estimate
      component.gridOptions.onSelectionChanged({} as any);

      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('en.mepEstimates.estimates.disabledCopyButtonTooltip');
      });
    });
  });

  describe('onActionItemClicked', () => {
    it('should call copyEstimateEvent if action is "create"', () => {
      createComponent();

      const createEstimateEventSpy = spyOn(component.createEstimateEvent, 'next');

      component.onActionItemClicked('create');

      expect(createEstimateEventSpy).toHaveBeenCalled();
    });

    it('should do nothing if action is not create', () => {
      createComponent();

      const createEstimateEventSpy = spyOn(component.createEstimateEvent, 'next');
      component.onActionItemClicked('anotherAction');

      expect(createEstimateEventSpy).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe$ to terminate subscriptions', () => {
      createComponent();

      const unsubscribeNextSpy = spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();

      expect(unsubscribeNextSpy).toHaveBeenCalled();
    });
  });
});
