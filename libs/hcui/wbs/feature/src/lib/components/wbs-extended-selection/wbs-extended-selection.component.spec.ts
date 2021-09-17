import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDropDownBoxComponent, DxDropDownBoxModule } from 'devextreme-angular';
import { EMPTY, of } from 'rxjs';
import { WbsSelectionGridColumnDefinition } from '../configuration/wbs-selection-grid-column-definition';
import { WbsExtendedSelectionComponent } from './wbs-extended-selection.component';

describe('WbsExtendedSelectionComponent', () => {
  let component: WbsExtendedSelectionComponent;
  let fixture: ComponentFixture<WbsExtendedSelectionComponent>;

  const wbsFacadeStub = <any>{
    get customerWbsNodes$() {
      return of([]);
    },
  };

  const wbsStateService: WbsStateService = <any>{
    get estimateWbsTreeList$() {
      return EMPTY;
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxDropDownBoxModule],
      providers: [
        WbsSelectionGridColumnDefinition,
        {
          provide: WbsFacade,
          useFactory: () => wbsFacadeStub,
        },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onManageWbsClicked', () => {
    it('should emit onManageWbsOptionClicked', () => {
      spyOn(component.onManageWbsOptionClicked, 'emit');
      component.onManageWbsClicked();
      expect(component.onManageWbsOptionClicked.emit).toHaveBeenCalledWith();
    });
    
    it('should close the wbs extended selection dropdown', () => {
      component.onManageWbsClicked();
      expect(component.isDropDownOpened).toEqual(false);
    });
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const updateDataSourceSpy = spyOn(component, 'updateDataSource');
      component.dataSource = <any>{};

      component.ngOnInit();

      expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
      expect(component.gridOptions.showColumnHeaders).toEqual(false);
      expect(component.gridOptions.showColumnLines).toEqual(false);
      expect(component.gridOptions.showBorders).toEqual(false);
      expect(component.gridOptions.grouping.expandMode).toEqual('rowClick');
      expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(component.gridOptions.editing.allowUpdating).toEqual(false);
      expect(component.gridOptions.selection.showRowSelector).toEqual(false);
      expect(component.gridOptions.filterRow).toBeDefined();
      expect(component.gridOptions.filterRow.visible).toEqual(true);
      expect(component.gridOptions.filterRow.operationDescriptions.between).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.contains).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.endsWith).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.equal).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.greaterThan).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.greaterThanOrEqual).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.lessThan).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.lessThanOrEqual).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.notContains).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.notEqual).toBeDefined();
      expect(component.gridOptions.filterRow.operationDescriptions.startsWith).toBeDefined();
      expect(component.gridOptions.filterRow.resetOperationText).toBeDefined();
      expect(component.gridOptions.filterRow.showAllText).toBeDefined();
    });
  });

  it('should remove all padding from the dropdown', () => {
    const dropdown = fixture.debugElement.query(By.directive(DxDropDownBoxComponent))
      .componentInstance as DxDropDownBoxComponent;
    const contentElement = {
      style: { padding: undefined },
      parentElement: {
        style: { padding: undefined },
      },
    };
    const args = { component: { _$content: [{ style: {} }], content: () => contentElement } };
    dropdown.onOpened.emit(args);

    expect(contentElement.style.padding).toEqual('0');
    expect(contentElement.parentElement.style.padding).toEqual(0);
  });

  it('onDropDownBoxOpened() should close the wbs extended selection dropdown', () => {
    const contentElement = {
      style: { padding: undefined },
      parentElement: {
        style: { padding: undefined },
      },
    };
    const event = { component: { content: () => contentElement } };

    component.onDropDownBoxOpened(event);

    expect(component.isDropDownOpened).toEqual(true);
  });
});
