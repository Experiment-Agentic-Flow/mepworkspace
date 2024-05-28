import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemLibraryToolbarComponent } from './item-library-toolbar.component';

describe('ItemLibraryToolbarComponent', () => {
  let component: ItemLibraryToolbarComponent;
  let fixture: ComponentFixture<ItemLibraryToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemLibraryToolbarComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ItemLibraryToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
