import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ModusWcFloatingPanelComponent } from './floating-panel.component';

describe('ModusWcFloatingPanelComponent', () => {
  let component: ModusWcFloatingPanelComponent;
  let fixture: ComponentFixture<ModusWcFloatingPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcFloatingPanelComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcFloatingPanelComponent);
    component = fixture.componentInstance;
    component.isOpen = signal(true);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
