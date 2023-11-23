import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadConnectionComponent } from './load-connection.component';

describe('LoadConnectionComponent', () => {
  let component: LoadConnectionComponent;
  let fixture: ComponentFixture<LoadConnectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadConnectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadConnectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
