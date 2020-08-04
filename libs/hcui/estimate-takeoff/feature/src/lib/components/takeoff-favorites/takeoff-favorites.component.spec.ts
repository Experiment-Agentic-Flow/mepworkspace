import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffFavoritesComponent } from './takeoff-favorites.component';

describe('TakeoffFavoritesComponent', () => {
  let component: TakeoffFavoritesComponent;
  let fixture: ComponentFixture<TakeoffFavoritesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffFavoritesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffFavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
