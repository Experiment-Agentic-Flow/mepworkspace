import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GenerateAnalyticsComponent } from './generate-analytics.component';

describe('GenerateAnalyticsComponent', () => {
  let component: GenerateAnalyticsComponent;
  let fixture: ComponentFixture<GenerateAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GenerateAnalyticsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GenerateAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit generate event when generateAnalytics is called', () => {
    const emitSpy = jest.spyOn(component.generate, 'emit');
    component.generateAnalytics();
    expect(emitSpy).toHaveBeenCalled();
  });
});
