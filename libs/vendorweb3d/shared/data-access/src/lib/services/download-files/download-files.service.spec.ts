import { TestBed } from '@angular/core/testing';
import { DownloadFilesService } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('DownloadFilesService', () => {
  let service: DownloadFilesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DownloadFilesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should log "Init Download Files" when initDownloadFiles is called', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    service.initDownloadFiles();
    expect(consoleSpy).toHaveBeenCalledWith('Init Download Files');
  });
});
