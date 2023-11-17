import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadLoadingComponent } from './load-loading.component';

describe('LoadLoadingComponent', () => {
  let component: LoadLoadingComponent;
  let fixture: ComponentFixture<LoadLoadingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadLoadingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadLoadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
