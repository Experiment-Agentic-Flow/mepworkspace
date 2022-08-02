import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper"

import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MoreMenuComponent } from './more-menu.component';

describe(MoreMenuComponent.name, () => {
  let component: MoreMenuComponent;
  let fixture: ComponentFixture<MoreMenuComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, TranslocoTestingModule],
      declarations: [MoreMenuComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
    .overrideModule(MatIconModule, {
      remove: { declarations: [MatIcon], exports: [MatIcon] },
      add: { declarations: [MockMatIconComponent], exports: [MockMatIconComponent] }
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MoreMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get icon class', () => {
    component.disabled = true;
    const iconClass = component.iconClass;
    expect(iconClass).toBe('more-icon-disabled');
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
