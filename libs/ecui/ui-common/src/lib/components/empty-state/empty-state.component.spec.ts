import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { EmptyStateComponent } from './empty-state.component';

describe(EmptyStateComponent.name, () => {
    let component: EmptyStateComponent;
    let fixture: ComponentFixture<EmptyStateComponent>;
  
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [MatIconModule]
      }).overrideModule(MatIconModule, {
        remove: {
           declarations: [MatIcon],
           exports: [MatIcon]
        },
        add: {
            declarations: [MockMatIconComponent],
            exports: [MockMatIconComponent]
       }
       })
        .compileComponents();
    });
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