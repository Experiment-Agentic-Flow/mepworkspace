import { async, TestBed } from '@angular/core/testing';
import { DrawingsDataAccessConfig } from './config/drawings-data-access.config';
import { AzureSignalRService } from './services/azure-signalr.service';
import { SharedDrawingsDataAccessModule } from './shared-drawings-data-access.module';

describe('SharedDrawingsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedDrawingsDataAccessModule.forRoot(<any>{})],
      providers: [AzureSignalRService, DrawingsDataAccessConfig]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedDrawingsDataAccessModule).toBeDefined();
  });
});
