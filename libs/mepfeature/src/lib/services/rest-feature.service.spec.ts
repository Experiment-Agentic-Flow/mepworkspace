import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { MepFeatureService } from './rest-feature.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';


describe('RestFeatureService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        MepFeatureService,
        { provide: MepFeatureConfigService, useValue: { }}]
    });
  });

  it('should be created', inject([MepFeatureService], (service: MepFeatureService) => {
    expect(service).toBeTruthy();
  }));
});
