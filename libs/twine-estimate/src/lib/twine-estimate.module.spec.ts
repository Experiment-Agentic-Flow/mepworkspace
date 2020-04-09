import { async, TestBed } from '@angular/core/testing';
import { TwineEstimateModule } from './twine-estimate.module';
import { RouterTestingModule } from '@angular/router/testing';
import { ModalUrlService } from 'libs/twine-libraries/src/lib/utils/modal-url-service';

describe('TwineEstimateModule', () => {
  beforeEach(async(() => {
    const modalUrlServiceStub = <any>{
      register() {

      }
    }
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TwineEstimateModule],
      providers: [{
        provide: ModalUrlService, useFactory: () => modalUrlServiceStub
      }]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineEstimateModule).toBeDefined();
  });
});
