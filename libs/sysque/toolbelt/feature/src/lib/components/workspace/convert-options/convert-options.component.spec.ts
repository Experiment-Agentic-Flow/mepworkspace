import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConvertOptionsComponent } from './convert-options.component';

describe('ConvertOptionsComponent', () => {
  let component: ConvertOptionsComponent;
  let fixture: ComponentFixture<ConvertOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConvertOptionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConvertOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
