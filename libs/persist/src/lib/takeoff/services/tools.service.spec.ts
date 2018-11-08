import { TestBed, inject } from '@angular/core/testing';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { ToolsService } from './tools.service';
import { TakeoffConfigService } from '../../../../../takeoff/src/lib/config/takeoff-config.service';

describe('ToolsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [
        ToolsService,
        {provide: TakeoffConfigService, useValue: {}}
      ]
    });
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));
});
