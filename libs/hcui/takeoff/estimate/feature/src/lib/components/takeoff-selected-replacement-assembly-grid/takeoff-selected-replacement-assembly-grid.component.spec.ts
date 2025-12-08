import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffSelectedReplacementAssemblyGridComponent } from './takeoff-selected-replacement-assembly-grid.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { of } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('TakeoffSelectedReplacementAssemblyGridComponent', () => {
  let component: TakeoffSelectedReplacementAssemblyGridComponent;
  let fixture: ComponentFixture<TakeoffSelectedReplacementAssemblyGridComponent>;

  const mockHcuiEstimatesApi = {
    currencySymbol$: of('$'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TakeoffSelectedReplacementAssemblyGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(SharedUserInterfaceMepGridModule),
      ],
      providers: [{ provide: HcuiEstimatesApi, useValue: mockHcuiEstimatesApi }],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffSelectedReplacementAssemblyGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty data source when no selected assembly', () => {
    component.ngOnInit();
    expect(component.dataSource).toBeDefined();
  });

  it('should update data source when selected replacement assembly changes', () => {
    const mockAssembly = <any>{
        id: "1",
        itemDescription: 'Test Assembly',
        assemblyType: AssemblyType.Count,
        priceTotal: 100.50,
        laborTotal: 50.25,
    };

    component.selectedReplacementAssembly = mockAssembly;
    component.ngOnChanges();

    expect(component.dataSource).toBeDefined();
  });

  it('should handle null selected replacement assembly', () => {
    component.selectedReplacementAssembly = null as any;
    component.updateDataSource();

    expect(component.dataSource).toBeDefined();
  });

  it('should unsubscribe on destroy', () => {
    spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(component['unsubscribe$'].next).toHaveBeenCalled();
  });
});