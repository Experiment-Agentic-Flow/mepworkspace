/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContentBrowserShellComponent } from './content-browser-shell.component';

describe('ContentBrowserShellComponent', () => {
  let component: ContentBrowserShellComponent;
  let fixture: ComponentFixture<ContentBrowserShellComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContentBrowserShellComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentBrowserShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // it('should create', () => {
  //   expect(component).toBeTruthy();
  // });
});
