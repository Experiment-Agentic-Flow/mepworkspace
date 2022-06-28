import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFavoriteItemsPanelComponent } from './add-favorite-items-panel.component';

describe('AddFavoriteItemsPanelComponent', () => {
  let component: AddFavoriteItemsPanelComponent;
  let fixture: ComponentFixture<AddFavoriteItemsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddFavoriteItemsPanelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFavoriteItemsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
