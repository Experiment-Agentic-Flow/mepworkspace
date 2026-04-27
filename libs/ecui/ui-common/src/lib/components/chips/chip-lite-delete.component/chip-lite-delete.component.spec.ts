import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { KeyboardEventKey } from '../../common/keyboard';
import { ChipLiteDeleteComponent } from './chip-lite-delete.component';

describe('ChipLiteDeleteComponent', () => {
  let component: ChipLiteDeleteComponent;
  let fixture: ComponentFixture<ChipLiteDeleteComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [ChipLiteDeleteComponent, 
        FormsModule, RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('executeDelete', () => {
    it('should emit delete event when executeDelete is called', () => {
      const spy = jest.spyOn(component.delete, 'emit');
      component.executeDelete();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyUp', () => {
    it('should emit delete event when Enter key is pressed', () => {
      const spy = jest.spyOn(component.delete, 'emit'); 
      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent,); 
      fixture.detectChanges(); 
      expect(spy).toHaveBeenCalled(); 
    });

    it('should emit delete event when Space key is pressed', () => {
      const spy = jest.spyOn(component.delete, 'emit'); 
      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent,); 
      fixture.detectChanges(); 
      expect(spy).toHaveBeenCalled();
    });

    it('should not emit delete event when a non-activation key is pressed', () => {
      const spy = jest.spyOn(component.delete, 'emit'); 
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent,); 
      fixture.detectChanges(); 
      expect(spy).not.toHaveBeenCalled(); 
    });
  });

});
