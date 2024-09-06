import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TreeSwitcherComponent } from './tree-switcher.component';

describe('TreeSwitcherComponent', () => {
  let component: TreeSwitcherComponent;
  let fixture: ComponentFixture<TreeSwitcherComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TreeSwitcherComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TreeSwitcherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
