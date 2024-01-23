import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadDiversityComponent } from './load-diversity.component';

describe('LoadDiversityComponent', () => {
  let component: LoadDiversityComponent;
  let fixture: ComponentFixture<LoadDiversityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadDiversityComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadDiversityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
