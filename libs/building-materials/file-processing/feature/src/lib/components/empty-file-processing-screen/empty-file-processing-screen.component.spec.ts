import { ComponentFixture, TestBed } from '@angular/core/testing';
import { outputToObservable } from '@angular/core/rxjs-interop';
import { EmptyFileProcessingScreenComponent } from './empty-file-processing-screen.component';

describe('EmptyFileProcessingScreenComponent', () => {
  let component: EmptyFileProcessingScreenComponent;
  let fixture: ComponentFixture<EmptyFileProcessingScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyFileProcessingScreenComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyFileProcessingScreenComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('uploadClicked output', () => {
    it('should emit when uploadClicked is triggered', () => {
      let emitted = false;
      outputToObservable(component.uploadClicked).subscribe(() => (emitted = true));

      component.uploadClicked.emit();

      expect(emitted).toBe(true);
    });
  });
});
