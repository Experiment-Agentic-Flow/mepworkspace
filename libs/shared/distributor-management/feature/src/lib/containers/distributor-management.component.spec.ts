import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { DistributorsGridComponent } from '../components/distributors-grid/distributors-grid.component';

import { DistributorManagementComponent } from './distributor-management.component';

describe('DistributorManagementComponent', () => {
  let component: DistributorManagementComponent;
  let fixture: ComponentFixture<DistributorManagementComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorManagementComponent, MockComponent(DistributorsGridComponent)],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorManagementComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
