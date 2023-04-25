import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { AddTreeItemMenuComponent } from './add-tree-item-menu.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('EditDialogComponent', () => {
  let component: AddTreeItemMenuComponent;
  let fixture: ComponentFixture<AddTreeItemMenuComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }],
      imports: [
        TranslocoTestingModule, TranslocoLocaleModule,
      ],
      declarations: [
        AddTreeItemMenuComponent
      ],
    })
    .compileComponents();
 
    fixture = TestBed.createComponent(AddTreeItemMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('clickInside and clickout', () => {
    it('should not call onOutsideClick if clickInside is called in between clickout', ()=>{
      const spy_onOutsideClick = spyOn(component.onOutsideClick, 'emit');

      component.clickout();
      component.clickInside();
      component.clickout();
      
      expect(spy_onOutsideClick).not.toHaveBeenCalled();
    });

    it('should call onOutsideClick if clickout is called twice', ()=>{
      const spy_onOutsideClick = spyOn(component.onOutsideClick, 'emit');

      component.clickout();
      component.clickout();
      
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });

    
    it('should call onOutsideClick if clickInside is called and clickout is called twice', ()=>{
      const spy_onOutsideClick = spyOn(component.onOutsideClick, 'emit');

      component.clickInside();
      component.clickout();
      component.clickout();
      
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });
  });

  describe('openAddStandardDialog', () => {
    it('should trigger onAddStandardClick and onOutsideClick', ()=>{
      const spy_onAddStandardClick = spyOn(component.onAddStandardClick, 'emit');
      const spy_onOutsideClick = spyOn(component.onOutsideClick, 'emit');

      component.openAddStandardDialog();

      expect(spy_onAddStandardClick).toHaveBeenCalled();
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });
  });

  describe('openAddPressureDialog', () => {
    it('should trigger onAddPressureClick and onOutsideClick', ()=>{
      const spy_onAddPressureClick = spyOn(component.onAddPressureClick, 'emit');
      const spy_onOutsideClick = spyOn(component.onOutsideClick, 'emit');
      spyOn(component, 'openAddPressureDialog').and.callThrough();

      component.openAddPressureDialog();
      
      expect(component.openAddPressureDialog).toHaveBeenCalled();
      expect(spy_onAddPressureClick).toHaveBeenCalled();
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });
  });
});
