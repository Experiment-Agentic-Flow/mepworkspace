import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedsystemsComponent } from './seedsystems.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CompletesystemmaterialComponent, ColorselectorComponent } from '@hcworkspace/material'
import { PersistConfigService } from '@hcworkspace/persist';
import { Store } from 'node_modules/@ngrx/store';
describe('SeedsystemsComponent', () => {
  let component: SeedsystemsComponent;
  let fixture: ComponentFixture<SeedsystemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      declarations: [ SeedsystemsComponent, CompletesystemmaterialComponent, ColorselectorComponent ],
      providers: [ Store, { provide: PersistConfigService, useValue: {}}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeedsystemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
