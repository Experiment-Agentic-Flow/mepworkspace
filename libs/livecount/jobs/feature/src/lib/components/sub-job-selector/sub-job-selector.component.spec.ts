import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { SubJobSelectorComponent } from './sub-job-selector.component';
import { DevExtremeModule } from 'devextreme-angular';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { SubJob } from '@hcworkspace/shared/estimates/model';

describe('SubJobSelectorComponent', () => {
  let component: SubJobSelectorComponent;
  let fixture: ComponentFixture<SubJobSelectorComponent>;

  const estimatesFacadeStub = <any>{
    selectedEstimate$: of({}),
    selectSubJob() {},
  };

  const router: Router = <any>{
    navigate() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevExtremeModule, TranslocoTestingModule, NgSelectModule],
      declarations: [SubJobSelectorComponent],
      providers: [
        SubJobSelectorComponent,
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: Router, useFactory: () => router },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return selected estimate sub jobs if it has sub jobs', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const mockSubJobs = [
      {
        id: 'Sub Job Id',
        name: 'Sub Job Name',
      },
    ];
    const mockEstimate = {
      id: 'Est Id',
      name: 'Est Name',
      subJobs: mockSubJobs,
    };

    estimatesFacade.selectedEstimate$ = of(<any>mockEstimate);

    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.subJobs).toEqual(mockSubJobs);
  });

  it('should return undefined if selected estimate is undefined', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(undefined);

    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.subJobs).toBeUndefined();
  });

  it('subJobChange() should set subJobSelected flag to be true when sub job is selected or changed', () => {
    const subJob: SubJob = { id: '1', name: 'sub job 1' };
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'selectSubJob');

    component.subJobSelected = false;
    component.subJobChange(subJob);

    expect(component.subJobSelected).toBeTruthy();
    expect(estimatesFacadeSpy).toHaveBeenCalledWith(subJob);
  });

  it('navigateToDrawings() should navigate to /drawings when user choose any option from the popup', () => {
    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.navigateToDrawings();

    expect(routerSpy).toHaveBeenCalledWith(['drawings']);
  });
});
