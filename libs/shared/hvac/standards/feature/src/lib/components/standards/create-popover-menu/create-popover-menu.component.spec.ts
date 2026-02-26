import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { CreatePopoverMenuComponent } from './create-popover-menu.component';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';

describe('CreatePopoverMenuComponent', () => {
  let component: CreatePopoverMenuComponent;
  let fixture: ComponentFixture<CreatePopoverMenuComponent>;
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [   { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideZoneChangeDetection()
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }), 
        TranslocoLocaleModule,
        CreatePopoverMenuComponent,
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreatePopoverMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('clickInside and clickout', () => {
    it('should not call onOutsideClick if clickInside is called in between clickout', ()=>{
      const spy_onOutsideClick = jest.spyOn(component.onOutsideClick, 'emit');

      component.clickout();
      component.clickInside();
      component.clickout();
      
      expect(spy_onOutsideClick).not.toHaveBeenCalled();
    });

    it('should call onOutsideClick if clickout is called twice', ()=>{
      const spy_onOutsideClick = jest.spyOn(component.onOutsideClick, 'emit');

      component.clickout();
      component.clickout();
      
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });

    
    it('should call onOutsideClick if clickInside is called and clickout is called twice', ()=>{
      const spy_onOutsideClick = jest.spyOn(component.onOutsideClick, 'emit');

      component.clickInside();
      component.clickout();
      component.clickout();
      
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });
  });

  describe('openAddStandardDialog', () => {
    it('should trigger onAddStandardClick and onOutsideClick', ()=>{
      const spy_onAddStandardClick = jest.spyOn(component.onAddStandardClick, 'emit');
      const spy_onOutsideClick = jest.spyOn(component.onOutsideClick, 'emit');

      component.openAddStandardDialog();

      expect(spy_onAddStandardClick).toHaveBeenCalled();
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });
  });

  describe('openAddPressureDialog', () => {
    it('should trigger onAddPressureClick and onOutsideClick', ()=>{
      const spy_onAddPressureClick = jest.spyOn(component.onAddPressureClick, 'emit');
      const spy_onOutsideClick = jest.spyOn(component.onOutsideClick, 'emit');

      component.openAddPressureDialog();
      
      expect(spy_onAddPressureClick).toHaveBeenCalled();
      expect(spy_onOutsideClick).toHaveBeenCalled();
    });
  });
});
