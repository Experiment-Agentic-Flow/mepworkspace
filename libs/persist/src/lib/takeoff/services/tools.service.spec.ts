import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ToolsService } from './tools.service';
import { PersistConfigService } from '../../config/services/persist-config.service';

describe('ToolsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [
        ToolsService,
        {provide: PersistConfigService, useValue: {}}
      ]
    });
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));
});
