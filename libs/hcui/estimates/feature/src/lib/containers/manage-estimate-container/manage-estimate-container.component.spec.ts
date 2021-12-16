import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageEstimateContainerComponent } from './manage-estimate-container.component';

describe('ManageEstimateContainerComponent', () => {
  let component: ManageEstimateContainerComponent;
  let fixture: ComponentFixture<ManageEstimateContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageEstimateContainerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageEstimateContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
