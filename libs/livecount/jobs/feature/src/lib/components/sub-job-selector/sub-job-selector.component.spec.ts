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
    selectedEstimateSubJobs$: of([]),
    selectSubJob() {},
    clearSelectedSubJob() {},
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

    estimatesFacade.selectedEstimateSubJobs$ = of(<any>mockSubJobs);

    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.subJobs).toEqual(mockSubJobs);
  });

  it('should return [] if selected estimate has no sub jobs', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateSubJobs$ = of([]);

    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.subJobs).toEqual([]);
  });

  it('subJobChange() should set subJobSelected flag to be true when sub job is selected or changed', () => {
    const subJob: SubJob = { id: '1', name: 'sub job 1' };
    component.subJobSelected = false;
    component.subJobChange(subJob);

    expect(component.subJobSelected).toBeTruthy();
    expect(component.selectedSubJob).toBe(subJob);
  });

  it('continueWithMasterJob() should clear selected sub job when user choose continue with master job', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'clearSelectedSubJob');

    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.continueWithMasterJob();

    expect(routerSpy).toHaveBeenCalledWith(['drawings']);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });

  it('selectSubJob() should set selected sub job when user choose select sub job', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'selectSubJob');

    fixture = TestBed.createComponent(SubJobSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.selectSubJob();

    expect(routerSpy).toHaveBeenCalledWith(['drawings']);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  });
});
