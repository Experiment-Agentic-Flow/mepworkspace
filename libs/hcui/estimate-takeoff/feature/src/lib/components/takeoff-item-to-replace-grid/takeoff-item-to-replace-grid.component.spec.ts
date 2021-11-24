import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffItemToReplaceGridComponent } from './takeoff-item-to-replace-grid.component';

describe('TakeoffItemToReplaceGridComponent', () => {
  let component: TakeoffItemToReplaceGridComponent;
  let fixture: ComponentFixture<TakeoffItemToReplaceGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TakeoffItemToReplaceGridComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemToReplaceGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
