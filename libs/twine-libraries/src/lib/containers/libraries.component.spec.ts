import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostlibrariesComponent } from '../components/costlibraries/costlibraries.component'
import { TwineCommonModule } from "../common/twine-common.module";

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LibrariesComponent, CostlibrariesComponent],
      imports: [RouterTestingModule, BrowserModule, FormsModule, HttpClientModule, TwineCommonModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
