import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpTextBlockComponent } from './help-text-block.component';

describe('HelpTextBlockComponent', () => {
  let component: HelpTextBlockComponent;
  let fixture: ComponentFixture<HelpTextBlockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpTextBlockComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpTextBlockComponent);
    component = fixture.componentInstance;
    component.helpTextBlock = { title: '', text: [''] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
