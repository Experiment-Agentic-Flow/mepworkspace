import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FavoriteItemsToolbarComponent } from './favorite-items-toolbar.component';

describe('FavoriteItemsToolbarComponent', () => {
  let component: FavoriteItemsToolbarComponent;
  let fixture: ComponentFixture<FavoriteItemsToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FavoriteItemsToolbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteItemsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
