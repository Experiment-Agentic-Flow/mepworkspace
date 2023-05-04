import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RenameDrawingMenuComponent } from './rename-drawing-menu.component';

describe('RenameDrawingComponent', () => {
  let component: RenameDrawingMenuComponent;
  let fixture: ComponentFixture<RenameDrawingMenuComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RenameDrawingMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});