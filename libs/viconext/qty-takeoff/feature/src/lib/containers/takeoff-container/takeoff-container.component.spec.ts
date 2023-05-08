import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffContainerComponent } from './takeoff-container.component';

describe('TakeoffContainerComponent', () => {
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TakeoffContainerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
