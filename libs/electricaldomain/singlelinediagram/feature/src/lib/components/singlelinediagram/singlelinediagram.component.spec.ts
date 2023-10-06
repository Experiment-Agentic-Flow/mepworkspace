import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SinglelinediagramComponent } from './singlelinediagram.component';

describe('SinglelinediagramComponent', () => {
  let component: SinglelinediagramComponent;
  let fixture: ComponentFixture<SinglelinediagramComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SinglelinediagramComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SinglelinediagramComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
