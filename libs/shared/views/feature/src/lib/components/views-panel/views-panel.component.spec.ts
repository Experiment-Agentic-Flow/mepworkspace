import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewsPanelComponent } from './views-panel.component';

describe('AnnotationFiltersPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewsPanelComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('invalidViewName', () => {
    it('should return false', () => {
      const result = component.invalidViewName();
      expect(result).toBeFalsy();
    })
  })
});
