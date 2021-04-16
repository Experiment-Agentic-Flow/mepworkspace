import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffListModalComponent } from './takeoff-list-modal.component';

describe('TakeoffListModalComponent', () => {
  let component: TakeoffListModalComponent;
  let fixture: ComponentFixture<TakeoffListModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TakeoffListModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffListModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
