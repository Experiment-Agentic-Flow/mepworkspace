import { waitForAsync, TestBed } from '@angular/core/testing';
import { ModifiedByCellTemplateComponent } from './modified-by-cell-template.component';

describe('ModifiedByCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [ModifiedByCellTemplateComponent],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(ModifiedByCellTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
