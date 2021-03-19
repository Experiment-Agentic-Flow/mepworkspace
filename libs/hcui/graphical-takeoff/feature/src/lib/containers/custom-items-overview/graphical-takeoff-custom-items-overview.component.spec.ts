import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphicalTakeoffCustomItemsOverviewComponent } from './graphical-takeoff-custom-items-overview.component';

describe('CustomItemsOverviewComponent', () => {
  let component: GraphicalTakeoffCustomItemsOverviewComponent;
  let fixture: ComponentFixture<GraphicalTakeoffCustomItemsOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GraphicalTakeoffCustomItemsOverviewComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
