import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../test/TestHelper";
import { Key } from '@grapecity/wijmo';
import { Router } from '@angular/router';
import { ChipLiteDeleteComponent } from './chip-lite-delete.component';

describe('ChipLiteDeleteComponent', () => {
  let component: ChipLiteDeleteComponent;
  let fixture: ComponentFixture<ChipLiteDeleteComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ChipLiteDeleteComponent],
      imports: [FormsModule, MatIconModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("can check onTabKeyEscape", () => { 
      const spy = spyOn(component.delete, 'emit'); 
      component.onKeyUp({ keyCode: Key.Space } as KeyboardEvent); 
      expect(spy).toHaveBeenCalled(); 
  }); 

  it("can check onTabKeyEscape1", () => { 
    const spy = spyOn(component.delete, 'emit'); 
    component.onKeyUp({ keyCode: Key.Enter } as KeyboardEvent,); 
    fixture.detectChanges(); 
    expect(spy).toHaveBeenCalled(); 
  }); 

  it("can check onTabKeyEscape2", () => { 
    const spy = spyOn(component.delete, 'emit'); 
    component.onKeyUp({ keyCode: Key.F1 } as KeyboardEvent,); 
    fixture.detectChanges(); 
    expect(spy).not.toHaveBeenCalled(); 
  });
});