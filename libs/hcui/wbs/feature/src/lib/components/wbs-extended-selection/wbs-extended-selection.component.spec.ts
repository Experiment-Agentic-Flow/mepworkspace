import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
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

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), DxDropDownBoxModule],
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

      fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
      component = fixture.componentInstance;
    })
  );

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('onManageWbsClicked', () => {
    it('should emit onManageWbsOptionClicked', () => {
      fixture.detectChanges();
      spyOn(component.onManageWbsOptionClicked, 'emit');
      component.onManageWbsClicked();
      expect(component.onManageWbsOptionClicked.emit).toHaveBeenCalledWith();
    });

    it('should close the dropdown', () => {
      fixture.detectChanges();
      component.onManageWbsClicked();
      expect(component.isDropDownOpened).toEqual(false);
    });
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      fixture.detectChanges();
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
    fixture.detectChanges();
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

  it('should close the dropdown on "Add or Remove Tags" click', () => {
    const onManageWbsClickedSpy = spyOn(component, 'onManageWbsClicked').and.callThrough();
    fixture.detectChanges();
    const selectedElement = fixture.debugElement.query(By.css('#manageWbsButton')).nativeElement;
    
    expect(selectedElement).toBeDefined();

    selectedElement.click();

    expect(component.isDropDownOpened).toEqual(false);
    expect(onManageWbsClickedSpy).toHaveBeenCalledTimes(1);
  });

  it('onDropDownBoxOpened() should open the dropdown', () => {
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

  it('The placeholder value for manage work breakdown should be "Add or Remove Tags"', () => {
    let expectedPlaceholder = 'Add or Remove Tags';

    const translation = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translation, 'translate');
    translationSpy.and.returnValue(expectedPlaceholder);

    fixture.detectChanges();

    const selectedElement = fixture.debugElement.query(By.css('#manageWbsButton')).nativeElement;
    const actualPlaceholder = selectedElement.innerText;

    // this is needed because when we take the div text from html, it will come with an extra space at the beginning of the text and with an extra space at the end of the text
    expectedPlaceholder = ' ' + expectedPlaceholder + ' ';

    expect(actualPlaceholder).toEqual(expectedPlaceholder);
  });

  it('The header text from "work breakdown section" should be "Work Breakdown"', () => {
    const expectedHeader = 'Work Breakdown';

    const translation = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translation, 'translate');
    translationSpy.and.returnValue(expectedHeader);

    fixture.detectChanges();

    const selectedElement = fixture.debugElement.query(By.css('.wbs-title')).nativeElement;
    const actualheader = selectedElement.innerText;

    expect(actualheader).toEqual(expectedHeader);
  });

  it('The add icon should be visible', () => {
    fixture.detectChanges();
    const selectedElement = fixture.debugElement.query(By.css('.ticons-add_circle_outline')).nativeElement;

    expect(selectedElement).toBeDefined();
  });
});
