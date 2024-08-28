import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TypicalsWorkBreakdownQuantityComponent } from './work-breakdown-quantity.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownQuantityGridComponent } from '../work-breakdown-quantity-grid/work-breakdown-quantity-grid.component';
import { MockComponent } from 'ng-mocks';

describe('TypicalsWorkBreakdownQuantityComponent', () => {
  let component: TypicalsWorkBreakdownQuantityComponent;
  let fixture: ComponentFixture<TypicalsWorkBreakdownQuantityComponent>;

  beforeEach(async () => {
    const hcuiEstimatesApiStub: HcuiEstimatesApi = <any> {
      estimateWbsTreeList$: EMPTY,
    }

    await TestBed.configureTestingModule({
      imports: [
        TypicalsWorkBreakdownQuantityComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MockComponent(WorkBreakdownQuantityGridComponent)],
      providers: [
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiStub },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypicalsWorkBreakdownQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the WBS categories', () => {
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown3',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId2',
        name: 'WorkBreakdown4',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
    ];

    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId1',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown4',
      },
    ];

    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((args) => {
      if(args === 'typicals.workBreakdown.treeNames.WorkBreakdown3') {
        return 'Phase';
      } else if(args === 'typicals.workBreakdown.treeNames.WorkBreakdown4') {
        return 'Area';
      }
    });

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    fixture = TestBed.createComponent(TypicalsWorkBreakdownQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsList).toEqual([
      { id: companyCategories[1].id, name: 'Area' },
      { id: companyCategories[0].id, name: 'Phase' },
    ]);
  });

  it('should set the selected category ', () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId1',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown4',
      },
    ];

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.estimateWbsTreeList$ = of(wbsTreeList);

    component.changeCategory({ id: 'treeId2', name: 'WorkBreakdown4' });
    expect(component.selectedCategoryId).toEqual('treeId2');
  });
});
