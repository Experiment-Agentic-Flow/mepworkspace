import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadConnectionTypeComponent } from './load-connection-type.component';

describe('LoadConnectionTypeComponent', () => {
  let component: LoadConnectionTypeComponent;
  let fixture: ComponentFixture<LoadConnectionTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadConnectionTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
