import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrimbleButtonComponent } from '../../components/trimble-button/trimble-button.component';
import { UiCommonComponent } from './ui-common.component';

describe('UiCommonComponent', () => {
  let component: UiCommonComponent;
  let fixture: ComponentFixture<UiCommonComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [ UiCommonComponent, TrimbleButtonComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UiCommonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    component.btnEventHandler({});
    expect(component).toBeTruthy();
  });

});
