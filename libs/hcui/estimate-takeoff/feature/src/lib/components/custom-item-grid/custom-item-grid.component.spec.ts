import { TestBed } from '@angular/core/testing';
import { CustomItemGridComponent } from './custom-item-grid.component';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

describe('CustomItemGridComponent', () => {
  beforeEach(() => {
    const customItemGridConfigFactoryStub = <any>{
      getGridOptions() {
        return <any>{
          editing: {},
          scrolling: {},
          dataSource: <any>{},
          stateStoring: { storageKey: '' },
          keyboardNavigation: {},
        };
      },
    };
    const stateService = { contentViewType$: EMPTY, userId$: EMPTY };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CustomItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: CustomItemGridConfigFactory, useFactory: () => customItemGridConfigFactoryStub },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{ keyboardNavigation: {} };
    component.dataSource = <any>{};
    component.deselectRow = of(false);

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the grid configuration from CustomItemGridConfigFactory and set the options', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const customItemGridConfigFactory: CustomItemGridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);

    const gridOptions = <any>{
      editing: {},
      scrolling: {},
      dataSource: <any>{},
      paging: {},
      keyboardNavigation: { editOnKeyPress: true },
    };

    const customItemGridConfigFactorySpy = spyOn(customItemGridConfigFactory, 'getGridOptions').and.returnValue(
      gridOptions
    );

    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.deselectRow = of(false);
    fixture.detectChanges();

    expect(customItemGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.UK);

    const expectedGridOptions = <any>{
      editing: {
        mode: 'cell',
        selectTextOnEditStart: true,
      },
      scrolling: {
        showScrollbar: 'onHover',
        rowRenderingMode: 'virtual',
        mode: 'virtual',
      },
      paging: {
        pageSize: 100,
      },
      keyboardNavigation: { editOnKeyPress: true },
      remoteOperations: true,
      dataSource: <any>{},
    };

    expect(component.gridOptions).toEqual(expectedGridOptions);
  });

  it('should deselect the row when deselectRow is true', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{ keyboardNavigation: {} };
    component.dataSource = <any>{};
    component.deselectRow = of(true);
    component.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ deselectAll() { } } } };

    const deselectSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

    fixture.detectChanges();

    expect(deselectSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit when onCustomItemSelected is called', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{ keyboardNavigation: {} };
    component.dataSource = <any>{};
    component.deselectRow = of(false);

    spyOn(component.customItemSelectedEvent, 'emit');

    const estimateLineItem = <EstimateLineItem>{
      id: "testId",
      quantity: 6
    };
    component.onCustomItemSelected([estimateLineItem]);

    fixture.detectChanges();
    expect(component.customItemSelectedEvent.emit).toHaveBeenCalledWith(estimateLineItem);
  });


  it('should not emit when eventObject is not defined', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const customItemGridConfigFactory: CustomItemGridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);

    const gridOptions = <any>{
      editing: {},
      scrolling: {},
      dataSource: <any>{},
      paging: {},
      keyboardNavigation: {},
    };

    spyOn(customItemGridConfigFactory, 'getGridOptions').and.returnValue(
      gridOptions
    );

    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{ keyboardNavigation: {} };
    component.dataSource = <any>{};
    component.deselectRow = of(false);

    spyOn(component.customItemSelectedEvent, 'emit');

    component.onCustomItemSelected(undefined);
    fixture.detectChanges();

    expect(component.customItemSelectedEvent.emit).not.toHaveBeenCalled();
  });

  it('should provide a storage key for saving grid state that is unique for the user and the custom item grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    stateservice.userId$ = of('user-id-1');

    const customItemGridConfigFactory: CustomItemGridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);

    const gridOptions = <any>{
      editing: {},
      scrolling: {},
      dataSource: <any>{},
      paging: {},
      stateStoring: {},
      keyboardNavigation: {},
    };

    spyOn(customItemGridConfigFactory, 'getGridOptions').and.returnValue(gridOptions);

    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    component.deselectRow = of(false);

    fixture.detectChanges();

    const expectedStorageKey = 'custom-item-grid-user-state-user-id-1';

    expect(component.gridOptions.stateStoring.storageKey).toEqual(expectedStorageKey);
  });
});
