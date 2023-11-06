import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContextMenuComponent } from './context-menu.component';

describe('ContextMenuComponent', () => {
  let component: ContextMenuComponent;
  let fixture: ComponentFixture<ContextMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ContextMenuComponent],
    });

    fixture = TestBed.createComponent(ContextMenuComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initially have isContextMenuVisible set to false', () => {
    expect(component.isContextMenuVisible).toBeFalsy();
  });

  it('should show the context menu when showContextMenu is called', () => {
    component.showContextMenu(new MouseEvent('click'));
    expect(component.isContextMenuVisible).toBeTruthy();
  });

  it('should hide the context menu when hideContextMenu is called', () => {
    component.showContextMenu(new MouseEvent('click'));
    component.hideContextMenu();
    expect(component.isContextMenuVisible).toBeFalsy();
  });

  it('should emit "Create System" when addSystem is called', () => {
    const contextMenuItemSelectedSpy = jest.spyOn(component.contextMenuItemSelected, 'emit');
    component.addSystem();
    expect(contextMenuItemSelectedSpy).toHaveBeenCalledWith('Create System');
  });

  it('should emit "Rename System" when editSystem is called', () => {
    const contextMenuItemSelectedSpy = jest.spyOn(component.contextMenuItemSelected, 'emit');
    component.editSystem();
    expect(contextMenuItemSelectedSpy).toHaveBeenCalledWith('Rename System');
  });

  it('should emit "Remove System" when removeSystem is called', () => {
    const contextMenuItemSelectedSpy = jest.spyOn(component.contextMenuItemSelected, 'emit');
    component.removeSystem();
    expect(contextMenuItemSelectedSpy).toHaveBeenCalledWith('Remove System');
  });
});
