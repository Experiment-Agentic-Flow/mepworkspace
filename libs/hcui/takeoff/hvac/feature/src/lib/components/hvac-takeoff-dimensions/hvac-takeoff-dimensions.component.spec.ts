import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffDimensionsComponent } from './hvac-takeoff-dimensions.component';
import { MockComponent } from 'ng-mocks';
import { HvacTakeoffDimensionsRowComponent } from '../hvac-takeoff-dimensions-row/hvac-takeoff-dimensions-row.component';

describe('HvacTakeoffDimensionsComponent', () => {
  beforeEach(waitForAsync(() => {
    
    TestBed.configureTestingModule({      
      declarations: [
        HvacTakeoffDimensionsComponent, 
        MockComponent(HvacTakeoffDimensionsRowComponent),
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
