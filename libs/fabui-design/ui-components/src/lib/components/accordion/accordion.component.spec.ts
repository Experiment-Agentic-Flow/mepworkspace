import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { ModusWcAccordionComponent } from './accordion.component';
import { ModusWcCollapseComponent } from '../collapse/collapse.component';

@Component({
  template: `
    <modus-wc-accordion>
      <modus-wc-collapse [options]="{ title: 'Item 1' }">
        <div>Content 1</div>
      </modus-wc-collapse>
      <modus-wc-collapse [options]="{ title: 'Item 2' }">
        <div>Content 2</div>
      </modus-wc-collapse>
    </modus-wc-accordion>
  `,
  standalone: true,
  imports: [ModusWcAccordionComponent, ModusWcCollapseComponent]
})
class TestHostComponent {}

describe('ModusWcAccordionComponent', () => {
  let component: ModusWcAccordionComponent;
  let fixture: ComponentFixture<ModusWcAccordionComponent>;
  let hostFixture: ComponentFixture<TestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcAccordionComponent, TestHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcAccordionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply custom class', () => {
    fixture.componentRef.setInput('customClass', 'my-custom-class');
    fixture.detectChanges();
    
    const accordion = fixture.nativeElement.querySelector('.modus-accordion');
    expect(accordion.classList.contains('my-custom-class')).toBe(true);
  });

  it('should contain collapse items', () => {
    const accordion = hostFixture.nativeElement.querySelector('modus-wc-accordion');
    const collapses = accordion.querySelectorAll('modus-wc-collapse');
    expect(collapses.length).toBe(2);
  });
});
