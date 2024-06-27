import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalsWorkBreakdownQuantityComponent } from './work-breakdown-quantity.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalsStateService } from '../application-services/typicals-state.service';
import { EMPTY, of } from 'rxjs';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';

describe('TypicalsWorkBreakdownQuantityComponent', () => {
  let component: TypicalsWorkBreakdownQuantityComponent;
  let fixture: ComponentFixture<TypicalsWorkBreakdownQuantityComponent>;

  beforeEach(async () => {

    const typicalsStateServiceStub: TypicalsStateService = <any> {
      companySettings$: EMPTY,
      selectedEstimate$: EMPTY,
      estimateWbsTreeList$: EMPTY,
      getCompanyCategoriesWithoutTier(){},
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
      providers: [
        { provide: TypicalsStateService, useValue: typicalsStateServiceStub },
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

  it('should display the estimate WBS for the new estimates', () => {
    const region = 'UK';
    const companyCategories = [
      <WbsTreeResponse>{
        forestId: 'forestId',
        id: 'treeId1',
        name: 'WorkBreakdown2',
        industry: DiscriminatorIndustry.Electrical,
        region: region,
      },
    ];
    const companySettings: CompanySettings = <any>{
      region: region
    };
    const selectedEstimate: HcuiEstimate = <any>{
      industry: DiscriminatorIndustry.Electrical
    };

    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown2',
      },
    ];

    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate')
      .withArgs('typicals.workBreakdown.treeNames.WorkBreakdown2')
      .and.returnValue('System');


    const typicalsStateService = TestBed.inject(TypicalsStateService);
    typicalsStateService.companySettings$ = of(companySettings);
    typicalsStateService.selectedEstimate$ = of(selectedEstimate);
    typicalsStateService.estimateWbsTreeList$ = of(wbsTreeList);
    spyOn(typicalsStateService, 'getCompanyCategoriesWithoutTier').and.returnValue(of(companyCategories));

    fixture = TestBed.createComponent(TypicalsWorkBreakdownQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsList).toEqual([
      { id: wbsTreeList[0].id, name: 'System' },
    ]);
  });

  it('should display the company WBS for the old estimates', () => {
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
    const companySettings: CompanySettings = <any>{
      region: region
    };
    const selectedEstimate: HcuiEstimate = <any>{
      industry: DiscriminatorIndustry.Electrical
    };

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
    spyOn(translocoService, 'translate')
      .withArgs('typicals.workBreakdown.treeNames.WorkBreakdown3')
      .and.returnValue('Phase')
      .withArgs('typicals.workBreakdown.treeNames.WorkBreakdown4')
      .and.returnValue('Area');


    const typicalsStateService = TestBed.inject(TypicalsStateService);
    typicalsStateService.companySettings$ = of(companySettings);
    typicalsStateService.selectedEstimate$ = of(selectedEstimate);
    typicalsStateService.estimateWbsTreeList$ = of(wbsTreeList);
    spyOn(typicalsStateService, 'getCompanyCategoriesWithoutTier').and.returnValue(of(companyCategories));

    fixture = TestBed.createComponent(TypicalsWorkBreakdownQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsList).toEqual([
      { id: companyCategories[1].id, name: 'Area' },
      { id: companyCategories[0].id, name: 'Phase' },
    ]);
  });
});
