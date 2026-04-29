import { SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem, MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@jsverse/transloco';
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
    spyOnAllFunctions(dialogService);

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [EstimateGridComponent, MockComponent(MEPGridComponent), MockComponent(MepToolbarComponent)],
      providers: [
        { provide: MepDialogService, useValue: dialogService },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        provideZoneChangeDetection(),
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
          text: 'mepEstimates.estimates.createEstimate',
        } as MEPToolbarItem,
      ];

      expect(createComponent().toolbarItems[0]).toEqual(expect.objectContaining(toolbarItems[0]));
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
      expect(component.hasEstimates).toBeTruthy();
    });

    it('should set gridOptions', () => {
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };

      createComponent();
      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      component.ngOnChanges(simpleChanges);

      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.remoteOperations).toBeFalsy();
      expect(component.gridOptions.editing.mode).toEqual('cell');
      expect(component.gridOptions.paging.pageSize).toEqual(100);
      expect(component.gridOptions.toolbarOptions.visible).toBeTruthy();
      expect(component.gridOptions.toolbarOptions.elementAttr).toEqual({ id: 'estimateGridToolbar' });
      expect(component.gridOptions.toolbarOptions.items.length).toEqual(5);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        expect.objectContaining({
          id: 'copyEstimateWithTakeoff',
          location: 'after',
          showPopupOnClick: false,
          template: 'customAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        expect.objectContaining({
          id: 'copyEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'customAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        expect.objectContaining({
          id: 'deleteEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'deleteAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[3]).toEqual(
        expect.objectContaining({
          id: 'editEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'editAction',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[4]).toEqual(
        expect.objectContaining({
          id: 'createEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'createAction',
          text: 'mepEstimates.estimates.createEstimate',
        })
      );
    });

    it('should set hideCreateEstimateButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideCreateEstimateButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideCreateEstimateButton$.getValue()).toBeFalsy();
    });

    it('should set hideCopyEstimateButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideCopyEstimateButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideCopyEstimateButton$.getValue()).toBeFalsy();
    });

    it('should set hideEditEstimateButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideEditEstimateButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideEditEstimateButton$.getValue()).toBeFalsy();
    });

    it('should set hideCopyEstimateWithTakeoffButton$', () => {
      const simpleChanges: SimpleChanges = {
        hideCopyEstimateWithTakeoffButton: new SimpleChange([], false, true),
      };

      createComponent().ngOnChanges(simpleChanges);

      expect(component.hideCopyEstimateWithTakeoffButton$.getValue()).toBeFalsy();
    });
  });

  describe('copyEstimate', () => {
    it('should call copyEstimateEvent', () => {
      createComponent();

      const copyEstimateEventSpy = jest.spyOn(component.copyEstimateEvent, 'next');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set copy estimate action on grid
      component.ngOnChanges(simpleChanges);

      component.gridOptions.toolbarOptions.items[1].itemClicked({} as MEPToolbarItem);

      expect(copyEstimateEventSpy).toHaveBeenCalled();
    });
  });

  describe('copyEstimateWithTakeoff', () => {
    it('should call copyEstimateWithTakeoffEvent with fresh estimate from grid datasource when available', () => {
      createComponent();

      const copyEstimateWithTakeoffEventSpy = jest.spyOn(component.copyEstimateWithTakeoffEvent, 'emit');
      const selectedEstimate: Estimate = { id: '1', name: 'test estimate' } as Estimate;
      const freshEstimate: Estimate = { id: '1', name: 'test estimate', updated: 'new data' } as any;

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      component.ngOnChanges(simpleChanges);

      // Mock the mepGrid with datasource that returns fresh data
      const mockDataSource = {
        items: jest.fn().mockReturnValue([freshEstimate]),
      };
      component.mepGrid = {
        dxGrid: {
          instance: {
            getDataSource: jest.fn().mockReturnValue(mockDataSource),
          },
        },
      } as any;

      // Select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [selectedEstimate] } as any);

      // Click copyEstimateWithTakeoff button (item 0)
      component.gridOptions.toolbarOptions.items[0].itemClicked({} as MEPToolbarItem);

      expect(copyEstimateWithTakeoffEventSpy).toHaveBeenCalledWith(freshEstimate);
    });

    it('should call copyEstimateWithTakeoffEvent with selected estimate as fallback when grid datasource unavailable', () => {
      createComponent();

      const copyEstimateWithTakeoffEventSpy = jest.spyOn(component.copyEstimateWithTakeoffEvent, 'emit');
      const estimate: Estimate = { id: '1', name: 'test estimate' } as Estimate;

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      component.ngOnChanges(simpleChanges);

      // No mepGrid mock - datasource will be undefined
      // Select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      // Click copyEstimateWithTakeoff button (item 0)
      component.gridOptions.toolbarOptions.items[0].itemClicked({} as MEPToolbarItem);

      expect(copyEstimateWithTakeoffEventSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: '1', name: 'test estimate' })
      );
    });
  });

  describe('deleteEstimate', () => {
    it('should call dialogService.deleteConfirmation with correct options and estimatesFacade.deleteEstimate on confirmation', fakeAsync(() => {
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

      const deleteConfirmationSpy = jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({
        afterClosed$: of(true),
      });

      //click on delete button
      component.gridOptions.toolbarOptions.items[2].itemClicked({} as MEPToolbarItem);

      expect(deleteConfirmationSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'mepEstimates.estimates.grid.deleteConfirmation',
          message: 'mepEstimates.estimates.grid.deleteConfirmationMessage',
          primaryButtonText: 'mepEstimates.estimates.grid.deleteConfirmation',
          secondaryButtonText: 'mepEstimates.cancel',
          dialogWidth: '380px',
          useInnerHTML: true,
          wrapperClass: 'delete-items-dialog',
        })
      );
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

      const deleteConfirmationSpy = jest.spyOn(dialogService, 'deleteConfirmation').mockReturnValue({
        afterClosed$: of(false),
      });

      //click on delete button
      component.gridOptions.toolbarOptions.items[2].itemClicked({} as MEPToolbarItem);

      expect(deleteConfirmationSpy).toHaveBeenCalled();
      expect(estimatesFacade.deleteEstimate).not.toHaveBeenCalled();
    }));
  });

  describe('editEstimate', () => {
    it('should call editEstimateEvent', () => {
      createComponent();

      const editEstimateEventSpy = jest.spyOn(component.editEstimateEvent, 'next');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set selection and edit estimate actions on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;
      //select an estimate
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      component.gridOptions.toolbarOptions.items[3].itemClicked({} as MEPToolbarItem);

      expect(editEstimateEventSpy).toHaveBeenCalledWith(estimate);
    });
  });

  describe('createEstimate', () => {
    it('should call createEstimateEvent', () => {
      createComponent();

      const createEstimateEventSpy = jest.spyOn(component.createEstimateEvent, 'next');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set create estimate action on grid
      component.ngOnChanges(simpleChanges);

      component.gridOptions.toolbarOptions.items[4].itemClicked({} as MEPToolbarItem);

      expect(createEstimateEventSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it('should update selectedRowsBehavior with selected rows data', () => {
      createComponent();

      const estimate: Estimate = { id: '1', name: 'test estimate' } as Estimate;

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      component.ngOnChanges(simpleChanges);

      // Trigger selection changed
      component.gridOptions.onSelectionChanged({ selectedRowsData: [estimate] } as any);

      // Verify that selectedRowsBehavior is updated with the passed data
      const selectedEstimates = (component as any).selectedRowsBehavior.getValue();
      expect(selectedEstimates[0]).toEqual(estimate);
      expect(selectedEstimates[0].name).toBe('test estimate');
    });

    it('should fallback to empty array if no selectedRowsData provided', () => {
      createComponent();
      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      component.ngOnChanges(simpleChanges);

      // Trigger selection changed with no data
      component.gridOptions.onSelectionChanged({} as any);

      // Should fallback to empty array
      const selectedEstimates = (component as any).selectedRowsBehavior.getValue();
      expect(selectedEstimates).toEqual([]);
    });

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
        expect(disable).toBeFalsy();
      });
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalsy();
      });
      component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalsy();
      });
      component.gridOptions.toolbarOptions.items[3].disableItem$.subscribe((disable) => {
        expect(disable).toBeFalsy();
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
        expect(disable).toBeTruthy();
      });
      component.gridOptions.toolbarOptions.items[1].disableItem$.subscribe((disable) => {
        expect(disable).toBeTruthy();
      });
      component.gridOptions.toolbarOptions.items[2].disableItem$.subscribe((disable) => {
        expect(disable).toBeTruthy();
      });
      component.gridOptions.toolbarOptions.items[3].disableItem$.subscribe((disable) => {
        expect(disable).toBeTruthy();
      });
    });
  });

  describe('onRowDblClick', () => {
    it('should call rowDoubleClickEvent', () => {
      createComponent();

      const rowDoubleClickEventSpy = jest.spyOn(component.rowDoubleClickEvent, 'emit');

      component.gridOptions = { scrolling: {}, editing: {}, toolbarOptions: {}, paging: {} } as any;
      const simpleChanges: SimpleChanges = {
        gridOptions: new SimpleChange([], {}, false),
      };
      // set row double click action on grid
      component.ngOnChanges(simpleChanges);

      const estimate: Estimate = { id: '1' } as Estimate;

      component.gridOptions.onRowDblClick({ data: estimate } as any);

      expect(rowDoubleClickEventSpy).toHaveBeenCalledWith(estimate);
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
        expect(tooltip).toEqual('mepEstimates.estimates.copyButtonTooltip');
      });
      component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('mepEstimates.estimates.copyButtonTooltip');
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
        expect(tooltip).toEqual('mepEstimates.estimates.disabledCopyButtonTooltip');
      });
      component.gridOptions.toolbarOptions.items[1].tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('mepEstimates.estimates.disabledCopyButtonTooltip');
      });
    });
  });

  describe('onActionItemClicked', () => {
    it('should call copyEstimateEvent if action is "create"', () => {
      createComponent();

      const createEstimateEventSpy = jest.spyOn(component.createEstimateEvent, 'next');

      component.onActionItemClicked('create');

      expect(createEstimateEventSpy).toHaveBeenCalled();
    });

    it('should do nothing if action is not create', () => {
      createComponent();

      const createEstimateEventSpy = jest.spyOn(component.createEstimateEvent, 'next');
      component.onActionItemClicked('anotherAction');

      expect(createEstimateEventSpy).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next on unsubscribe$ to terminate subscriptions', () => {
      createComponent();

      const unsubscribeNextSpy = jest.spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();

      expect(unsubscribeNextSpy).toHaveBeenCalled();
    });
  });
});
