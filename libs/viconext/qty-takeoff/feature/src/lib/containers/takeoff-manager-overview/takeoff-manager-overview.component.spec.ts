import { TestBed, waitForAsync } from '@angular/core/testing';

import { TakeoffManagerOverviewComponent } from './takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/takeoff-item-grid.component';
import { MockComponent } from 'ng-mocks';

describe('TakeoffManagerOverviewComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffManagerOverviewComponent, MockComponent(TakeoffItemGridComponent)],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffManagerOverviewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
