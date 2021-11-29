import { TestBed, inject } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MenuJobsConfig } from './menu-jobs-config';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';

describe('MenuJobsConfig', () => {
  const menuDefinitionStub = {
    jobs() {
      return <any>{ id: 'menuJobs', link: '/jobs' };
    },

    drawings() {
      return <any>{ id: 'menuDrawings', link: '/drawings' };
    },

    graphicalTakeoff() {
      return <any>{ id: 'menuGraphicalTakeoff', link: '/graphical-takeoff' };
    },

    settings() {
      return <any>{ id: 'menuSettings', link: '/settings' };
    },

    separator() {
      return <any>{ isSeparator: true };
    },
  };

  const estimateFacadeStub = {
    selectedEstimate$: of(<any>{ physicalDrawings: [], version: undefined }),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuJobsConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimateFacadeStub) },
      ],
    });
  });

  it('should create', inject([MenuJobsConfig], (service: MenuJobsConfig) => {
    expect(service).toBeTruthy();
  }));

  [<PhysicalDrawing>{ name: 'name', id: '123' }, []].forEach((phDrawings) =>
    it('should include the Drawings link when estimate version is 2 and it has or not physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: phDrawings, version: 2 });

      const subject = TestBed.inject(MenuJobsConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((opt: MenuOptions) => {
        emissions.push(opt);
      });

      expect(emissions[0].menuTop[0].id).toEqual('menuJobs');
      expect(emissions[0].menuTop[1].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[2].id).toEqual('menuDrawings');
    })
  );

  [1, undefined, null].forEach((estimateVersion) =>
    it('should not include the Drawings link for v1 estimates with physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{
        physicalDrawings: [<PhysicalDrawing>{ name: 'name', id: '123' }],
        version: estimateVersion,
      });

      const subject = TestBed.inject(MenuJobsConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((v: MenuOptions) => {
        emissions.push(v);
      });
      expect(emissions[0].menuTop[2].id).not.toEqual('menuDrawings');

    })
  );

});
