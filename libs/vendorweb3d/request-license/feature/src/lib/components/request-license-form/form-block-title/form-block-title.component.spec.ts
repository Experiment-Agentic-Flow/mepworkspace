import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBlockTitleComponent } from './form-block-title.component';

describe('FormBlockTitleComponent', () => {
  let component: FormBlockTitleComponent;
  let fixture: ComponentFixture<FormBlockTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormBlockTitleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FormBlockTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
