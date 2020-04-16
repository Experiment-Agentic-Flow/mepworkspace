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
});
