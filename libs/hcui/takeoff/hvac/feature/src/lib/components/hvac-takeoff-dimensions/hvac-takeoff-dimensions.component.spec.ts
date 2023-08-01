import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffDimensionsComponent } from './hvac-takeoff-dimensions.component';

describe('HvacTakeoffDimensionsComponent', () => {
  beforeEach(waitForAsync(() => {
    
    TestBed.configureTestingModule({      
      declarations: [
        HvacTakeoffDimensionsComponent, 
     
      ],
      providers: [
        
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffDimensionsComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
