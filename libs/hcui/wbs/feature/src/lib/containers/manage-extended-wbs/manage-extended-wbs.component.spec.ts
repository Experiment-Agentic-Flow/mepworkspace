import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ManageExtendedWbsGridColumnDefinition } from '../../components/configuration/manage-extended-wbs-grid-column-definition';

import { ManageExtendedWbsComponent } from './manage-extended-wbs.component';

describe('ManageExtendedWbsComponent', () => {
  let component: ManageExtendedWbsComponent;
  let fixture: ComponentFixture<ManageExtendedWbsComponent>;

  const wbsFacadeStub = <any>{
    toggleManageWbsSlider() {},
    get customerWbsNodes$() {
      return of([]);
    }
  };

  const wbsStateService = <any> {
    get estimateWbsTreeList$() {
      return EMPTY;
    },
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        ManageExtendedWbsComponent,
        SliderPanelComponent,
        MockComponent(MEPGridComponent),
        MockDirective(SpinnerDirective),
        MockDirective(CdkTrapFocus),
      ],
      providers: [
        ManageExtendedWbsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateService}
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleManageWbsSlider with false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

    component.onCancel();

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('ngOnInit() should set the grid options', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.gridOptions = <any>{
      editing: {
        mode: '',
        allowUpdating: null,
      },
      scrolling: {
        showScrollbar: '',
      },
      paging: {
        enabled: null,
      },
      grouping: {
        autoExpandAll: null,
      },
    };
    component.dataSource = <any>{};

    component.ngOnInit();

    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.editing.mode).toEqual('row');
    expect(component.gridOptions.editing.allowUpdating).toBeDefined();
    expect(component.gridOptions.editing.allowUpdating).toEqual(false);
    expect(component.gridOptions.paging.enabled).toBeDefined();
    expect(component.gridOptions.paging.enabled).toEqual(true);
    expect(component.gridOptions.grouping.autoExpandAll).toBeDefined();
    expect(component.gridOptions.grouping.autoExpandAll).toEqual(true);
  });

  it('on updateDataSource() should set activeWbsNodes and gridOptions.dataSource', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);

    const wbsNode: WbsNode = {
      id: 'id',
      nodeName: 'nodeName',
      treeId: 'regionIndustryReferenceTreeId',
      forestId: 'customerForestId',
      deleted: false,
    };

    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode]));

    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.activeWbsNodes).toEqual(<WbsNode[]>[wbsNode]);
  });

  it('on updateDataSource() should add nodes to empty categories', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);

    const treeId1 = '123';
    const colorTree1 = 'blue';
    const nameTree1 = 'Area';
    const treeId2 = '1234';
    const colorTree2 = 'red';
    const nameTree2 = 'System';
    const wbsTrees: WorkBreakdownTree[] = [
      { id: treeId1, name: nameTree1, color: colorTree1 },
      { id: treeId2, name: nameTree2, color: colorTree2 },
    ];
    const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
    spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of(wbsTrees));

    const wbsNode: WbsNode = {
      id: 'id',
      nodeName: 'nodeName',
      treeId: treeId1,
      forestId: 'customerForestId',
      deleted: false,
    };

    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of([wbsNode]));

    const fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.activeWbsNodes[0]).toEqual(wbsNode);
    expect(component.activeWbsNodes.length).toEqual(2);
    expect(component.activeWbsNodes[1].treeId).toEqual(treeId2);
    expect(component.activeWbsNodes[1].nodeName).toEqual('en.workBreakdownStructure.treeNames.emptyCategory');
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });
});
