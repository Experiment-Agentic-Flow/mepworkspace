import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { EmptyStateComponent } from './empty-state.component';

describe(EmptyStateComponent.name, () => {
    let component: EmptyStateComponent;
    let fixture: ComponentFixture<EmptyStateComponent>;
  
    beforeEach(waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [MatIconModule]
      });
    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(EmptyStateComponent);
      component = fixture.componentInstance;
      component.id = 'es';
      component.title = 'Title';
      component.innerText = 'Text';
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
});