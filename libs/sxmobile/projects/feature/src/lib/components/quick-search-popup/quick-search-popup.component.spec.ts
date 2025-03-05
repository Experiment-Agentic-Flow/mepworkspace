import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickSearchPopupComponent } from './quick-search-popup.component';

describe('QuickSearchPopupComponent', () => {
  let component: QuickSearchPopupComponent;
  let fixture: ComponentFixture<QuickSearchPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuickSearchPopupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QuickSearchPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
