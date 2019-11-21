import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateSetupComponent } from './estimate-setup.component';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { Routes } from '@angular/router';

@Component({ template: '' })
class FakeComponent {}

describe('EstimateSetupComponent', () => {
  let component: EstimateSetupComponent;
  let fixture: ComponentFixture<EstimateSetupComponent>;

  beforeEach(async(() => {
    const routes: Routes = [
      { path: 'takeoff', component: FakeComponent },
      { path: 'estimates', component: FakeComponent },
      { path: 'other', component: FakeComponent }
    ];
    TestBed.configureTestingModule({
      imports:[
        RouterTestingModule.withRoutes(routes)
      ],
      declarations: [ EstimateSetupComponent, FakeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});