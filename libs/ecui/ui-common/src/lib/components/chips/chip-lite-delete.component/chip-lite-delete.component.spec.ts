import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { KeyboardEventKey } from '../../common/keyboard';
import { ChipLiteDeleteComponent } from './chip-lite-delete.component';

describe('ChipLiteDeleteComponent', () => {
  let component: ChipLiteDeleteComponent;
  let fixture: ComponentFixture<ChipLiteDeleteComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ChipLiteDeleteComponent],
      imports: [FormsModule, MatIconModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("can delete", () => {
      const spy = spyOn(component.delete, 'emit');
      component.executeDelete();
      expect(spy).toHaveBeenCalled();
  });
  
  it("can handle keyup Enter", () => { 
    const spy = spyOn(component.delete, 'emit'); 
    component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent,); 
    fixture.detectChanges(); 
    expect(spy).toHaveBeenCalled(); 
  });

  it("can handle keyup Space", () => { 
    const spy = spyOn(component.delete, 'emit'); 
    component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent,); 
    fixture.detectChanges(); 
    expect(spy).toHaveBeenCalled();
  });
  it("else part for keyup", () => { 
    const spy = spyOn(component.delete, 'emit'); 
    component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent,); 
    fixture.detectChanges(); 
    expect(spy).not.toHaveBeenCalled(); 
  });
});
