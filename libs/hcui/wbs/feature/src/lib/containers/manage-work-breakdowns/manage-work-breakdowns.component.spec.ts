import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageWorkBreakdownsComponent } from './manage-work-breakdowns.component';
import { WbsFacade } from 'libs/hcui/wbs/data-access/src/lib/+state/wbs.facade';
import { EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { take } from 'rxjs/operators';

describe('ManageWorkBreakdownsComponent', () => {
  let component: ManageWorkBreakdownsComponent;
  let fixture: ComponentFixture<ManageWorkBreakdownsComponent>;

  const wbsFacadeStub = <any>{
    customerWbsNodes$: EMPTY,
    toggleManageWbsSlider() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ ManageWorkBreakdownsComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCancel() should call toggleManageWbsSlider with false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

    component.onCancel()
    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('should set the grid options', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.gridOptions = <any>{
      editing: {
        mode: '',
      },
      scrolling: {
        showScrollbar: ''
      }
    };
    component.dataSource = <any>{};

    component.ngOnInit();

    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.editing.mode).toEqual('cell');
    expect(component.gridOptions.onToolbarPreparing).toBeDefined();
    expect(component.gridOptions.onRowRemoved).toBeDefined();
    expect(component.gridOptions.onSelectionChanged).toBeDefined();
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges()
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('should set wbsNodes on ngOnInit', () =>{
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    
    const wbsNode: WbsNode = {nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834'}
    wbsFacade.customerWbsNodes$ = of(<WbsNode[]>[wbsNode]);
    component.ngOnInit();

    expect(component.wbsNodes).toEqual(<WbsNode[]>[wbsNode]);
  });

  it('onSelectionChanged() should enable the delete icon', () => {
    const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    const component = fixture.componentInstance;

    const selectedItemKeys: any[] = [];
    selectedItemKeys.push({ key: '1' });

    const options: any = { selectedRowKeys: selectedItemKeys };
    fixture.detectChanges();

    component.gridOptions.onSelectionChanged(options);
    let isEnableDeleteButtonResult: boolean = false;
    component.isEnableDeleteButton$
      .pipe(take(1))
      .subscribe((isEnableDeleteButton) => (isEnableDeleteButtonResult = isEnableDeleteButton));
    expect(isEnableDeleteButtonResult).toBeTruthy();
  });

  [{ options: undefined }, { options: null }, { options: {} }].forEach((testCase) => {
    it('onSelectionChanged() should not enable the delete icon', () => {
      const fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
      const component = fixture.componentInstance;

      const options = testCase.options;
      fixture.detectChanges();

      component.gridOptions.onSelectionChanged(options);
      let isEnableDeleteButtonResult: boolean = false;
      component.isEnableDeleteButton$
        .pipe(take(1))
        .subscribe((isEnableDeleteButton) => (isEnableDeleteButtonResult = isEnableDeleteButton));

      expect(isEnableDeleteButtonResult).toBeFalsy();
    });
  });
});
