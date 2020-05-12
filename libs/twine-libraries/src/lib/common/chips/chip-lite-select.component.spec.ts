import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../test/TestHelper";
import { Key } from '@grapecity/wijmo';
import { Router } from '@angular/router';
import { ChipLiteSelectComponent } from './chip-lite-select.component';


describe('ChipLiteSelectComponent', () => {
  let component: ChipLiteSelectComponent;
  let fixture: ComponentFixture<ChipLiteSelectComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ChipLiteSelectComponent],
      imports: [FormsModule, MatIconModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // it("can check toggleSelect", () => { 
  //   spyOn(component.selected, 'emit');
  //   component.isSelected = !(component.isSelected);
  //   // expect(component.selected.).toBeTruthy();
  //   component.toggleSelected();
  //   expect(component.selected.emit).toBeTruthy();
  // }); 
  
});