import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateWbsTagComponent } from './create-wbs-tag.component';

describe('CreateWbsTagComponent', () => {
  let component: CreateWbsTagComponent;
  let fixture: ComponentFixture<CreateWbsTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateWbsTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateWbsTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
