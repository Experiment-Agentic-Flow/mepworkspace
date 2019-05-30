import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffinstructComponent } from './takeoffinstruct.component';

describe('TakeoffinstructComponent', () => {
  let component: TakeoffinstructComponent;
  let fixture: ComponentFixture<TakeoffinstructComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffinstructComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffinstructComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
