import { TestBed } from '@angular/core/testing';
import { ItemManagerService } from './item-manager.service';
import { ItemManagerConfig } from '../config/item-manager.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('ItemManagerService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule
    ],
    providers: [
      ItemManagerService,
      { provide: ItemManagerConfig, useValue: {} }
    ]
  }));

  it('should be created', () => {
    const service: ItemManagerService = TestBed.get(ItemManagerService);
    expect(service).toBeTruthy();
  });

  describe('Load Takeoff Lists', () => {
    it('should emit the Takeoff Lists when successfully fetched from API endpoint', () => {
      const config: ItemManagerConfig = TestBed.get(ItemManagerConfig);
      config.itemManagerURI = 'http://itemmanager.service';
  
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const subject: ItemManagerService = TestBed.get(ItemManagerService);
  
      subject.loadTakeoffLists().subscribe();
  
      const req = httpTestingController.expectOne('http://itemmanager.service/takeofflists');
      expect(req.request.method).toEqual('GET');
    });
  });
});
