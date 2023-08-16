import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffDimensionsRowComponent } from './hvac-takeoff-dimensions-row.component';
import { MockComponent } from 'ng-mocks';
import { DxNumberBoxComponent } from 'devextreme-angular';

describe('HvacTakeoffDimensionsComponent', () => {
  beforeEach(waitForAsync(() => {
    
    TestBed.configureTestingModule({      
      declarations: [
        HvacTakeoffDimensionsRowComponent, 
        MockComponent(DxNumberBoxComponent),
      ],
      providers: [
        
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
