import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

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

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });
});
