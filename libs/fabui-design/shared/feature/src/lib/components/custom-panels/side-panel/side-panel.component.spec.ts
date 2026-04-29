import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ModusWcSidePanelComponent } from './side-panel.component';

describe('ModusWcSidePanelComponent', () => {
  let component: ModusWcSidePanelComponent;
  let fixture: ComponentFixture<ModusWcSidePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcSidePanelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcSidePanelComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', signal(true));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
