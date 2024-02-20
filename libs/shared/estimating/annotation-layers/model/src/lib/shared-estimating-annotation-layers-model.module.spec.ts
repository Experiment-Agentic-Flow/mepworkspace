import { TestBed } from '@angular/core/testing';
import { SharedEstimatingAnnotationLayersModelModule } from './shared-estimating-annotation-layers-model.module';

describe('SharedEstimatingAnnotationLayersModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatingAnnotationLayersModelModule],
    }).compileComponents();
  });

  it('should have a module definition', () => {
    expect(SharedEstimatingAnnotationLayersModelModule).toBeDefined();
  });
});
