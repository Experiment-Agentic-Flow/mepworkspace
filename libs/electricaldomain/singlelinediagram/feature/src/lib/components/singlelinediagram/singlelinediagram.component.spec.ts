import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SingleLineDiagramComponent } from './singlelinediagram.component';

describe('SingleLineDiagramComponent', () => {
  let component: SingleLineDiagramComponent;
  let fixture: ComponentFixture<SingleLineDiagramComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SingleLineDiagramComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SingleLineDiagramComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
