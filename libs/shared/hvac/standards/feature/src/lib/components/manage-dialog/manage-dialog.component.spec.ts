import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { ManageDialogComponent } from './manage-dialog.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { UniqueItemNameDirective } from '@hcworkspace/shared/legacy/ui';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ManageDialogComponent', () => {
  let component: ManageDialogComponent;
  let fixture: ComponentFixture<ManageDialogComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ManageDialogComponent
      ],
      declarations: [UniqueItemNameDirective],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
      .compileComponents();

    TestBed.overrideComponent(ManageDialogComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
