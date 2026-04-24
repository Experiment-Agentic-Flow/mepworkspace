import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EmptyStateComponent } from './empty-state.component';

describe(EmptyStateComponent.name, () => {
    let component: EmptyStateComponent;
    let fixture: ComponentFixture<EmptyStateComponent>;
  
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ EmptyStateComponent ],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    });
    beforeEach(() => {
      fixture = TestBed.createComponent(EmptyStateComponent);
      component = fixture.componentInstance;
      component.id = 'es';
      component.title = 'Title';
      component.innerText = 'Text';
      fixture.detectChanges();
    });
  
    describe('component creation', () => {
      it('should create', () => { // COVERAGE_ONLY
        expect(component).toBeTruthy();
      });
    });
});