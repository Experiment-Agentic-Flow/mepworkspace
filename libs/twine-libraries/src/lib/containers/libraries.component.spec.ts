import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { RouterTestingModule } from '@angular/router/testing';
import { TestScheduler } from "rxjs/testing";
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material';
import { BrowserModule } from '@angular/platform-browser';
import { CostlibrariesComponent } from '../components/costlibraries/costlibraries.component'


describe('LibrariesComponent', () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;


  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LibrariesComponent, CostlibrariesComponent],
      imports: [RouterTestingModule, BrowserModule, MatIconModule, FormsModule, HttpClientModule,StoreModule.forRoot({})],
      providers: [Store]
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
