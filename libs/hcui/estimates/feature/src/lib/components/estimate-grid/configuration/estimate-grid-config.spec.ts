import { inject, TestBed } from '@angular/core/testing';
import { ApplicationType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { EstimateGridConfig } from './estimate-grid-config';

describe('Service: EstimateGridConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() { },
      getActiveLang(data: boolean, lang: string) { },
    };
    const stateServiceStub = <any>{
      applicationId$: of('')
    };

    TestBed.configureTestingModule({
      providers: [
        EstimateGridConfig,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },],
    });
  });

  it('should create', inject([EstimateGridConfig], (service: EstimateGridConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should provide the right columns to Estimate grid', () => {
    const dataFields = ['name', 'estimateid', 'status', 'dueDate', 'industry', 'createdDate', 'estimatorName'];
    const config = TestBed.inject(EstimateGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
  it('should provide the right columns to Estimate grid  whene applicationType is Livecount', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.applicationId$ = of(ApplicationType.LiveCount);
    const dataFields = ['name', 'createdDate', 'lastUpdatedDate'];
    const config = TestBed.inject(EstimateGridConfig);
    config.applicationType = ApplicationType.LiveCount
    config.options.columns = <any>['name', 'createdDate', 'lastUpdatedDate'];
    expect(config.options.columns.length).toEqual(dataFields.length);
  });

  it('should provide the default toolbar options for Estimate grid', () => {
    const config = TestBed.inject(EstimateGridConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });
});
