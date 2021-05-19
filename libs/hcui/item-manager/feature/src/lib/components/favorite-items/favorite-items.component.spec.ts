import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FavoriteItemsComponent } from './favorite-items.component';

describe('FavoriteItemsComponent', () => {
  let component: FavoriteItemsComponent;
  let fixture: ComponentFixture<FavoriteItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [ FavoriteItemsComponent ],
      providers: [ { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} } ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
