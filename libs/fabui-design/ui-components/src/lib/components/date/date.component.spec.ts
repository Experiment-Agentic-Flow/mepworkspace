import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcDateComponent } from './date.component';

describe('ModusWcDateComponent', () => {
  let component: ModusWcDateComponent;
  let fixture: ComponentFixture<ModusWcDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcDateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
