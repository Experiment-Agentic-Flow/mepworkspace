import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { SymbolPointsManagementComponent } from './symbol-points-management.component';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DxSelectBoxModule, DxListModule } from 'devextreme-angular';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockService } from 'ng-mocks';
import { FabricExtensionsService } from '@hcworkspace/shared/canvas-framework/util';

describe('SymbolPointsComponent', () => {
  let component: SymbolPointsManagementComponent;
  let fixture: ComponentFixture<SymbolPointsManagementComponent>;

  let fabricExtensionsService: FabricExtensionsService;

  const stateServiceStub = {
    allSymbolPoints$: of(),
    selectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds() {},
    loadAllSymbolPoints() {},
    updateSelectedSymbolPointIds() {},
  };

  beforeEach(async () => {
    fabricExtensionsService = MockService(FabricExtensionsService);

    await TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxListModule],
      declarations: [SymbolPointsManagementComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FabricExtensionsService, useFactory: () => fabricExtensionsService },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SymbolPointsManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should assign observables from the state service on ngOnInit()', fakeAsync(() => {
    const stateService = TestBed.inject(StateService);
    const mockSymbolPoints = [<any>{ id: '1' }];
    const expectedDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: mockSymbolPoints,
      }),
      paginate: true,
      pageSize: 100,
    });
    stateService.allSymbolPoints$ = of(mockSymbolPoints);
    stateService.selectedSymbolPointIds$ = of(['1', '2']);
    spyOn(stateService, 'loadSelectedSymbolPointIds');
    component.ngOnInit();
    flush();
    fixture.detectChanges();
    expect(component.selectedSymbolPointIds$).toEqual(stateService.selectedSymbolPointIds$);
  }));

  it('should call onUpdateSymbolPoints', () => {
    const stateService = TestBed.inject(StateService);
    const IDs = ['1', '2'];
    spyOn(stateService, 'updateSelectedSymbolPointIds').and.callThrough();
    component.onUpdateSymbolPoints(IDs);
    expect(stateService.updateSelectedSymbolPointIds).toHaveBeenCalledWith(IDs);
  });

  it('should call sortByName', () => {
    const symbolPoints = <any>[
      { id: '1', name: '', fileType: 'svg', url: '' },
      { id: '2', name: '', fileType: 'svg', url: '' },
    ];
    const result = component.sortByName(symbolPoints);

    expect(result).toEqual(symbolPoints);
  });
});
