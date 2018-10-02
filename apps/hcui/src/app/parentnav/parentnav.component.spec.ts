import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentnavComponent } from './parentnav.component';
import { DxMenuModule } from 'node_modules/devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';

describe('ParentnavComponent', () => {
  let component: ParentnavComponent;
  let fixture: ComponentFixture<ParentnavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[DxMenuModule, RouterTestingModule ],
      declarations: [ ParentnavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ParentnavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
