import { TestBed } from '@angular/core/testing';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SharedEstimatingGraphicalTakeoffFeatureApiService } from './shared-estimating-graphical-takeoff-feature.api-service';

describe('SharedGraphicalTakeoffFeatureApiService', () => {
  let exportService: ExportService;

  beforeEach(() => {
    exportService = MockService(ExportService, {
      exportOverlays() {
        return Promise.resolve();
      },
    });
    spyOnAllFunctions(exportService);
    (exportService.exportOverlays as jest.Mock).mockReturnValue(Promise.resolve());

    TestBed.configureTestingModule({
      providers: [
        SharedEstimatingGraphicalTakeoffFeatureApiService,
        { provide: ExportService, useValue: exportService },
      ],
    });
  });

  describe('exportOverlays', () => {
    it('should call exportDrawings from the export service', () => {
      const exportService = TestBed.inject(ExportService);
      const api = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureApiService);

      api.exportOverlays([{ id: '1234' }] as any[]);

      expect(exportService.exportOverlays).toHaveBeenCalledWith([{ id: '1234' }]);
    });
  });
});
