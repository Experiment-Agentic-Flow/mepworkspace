import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { ManageDialogComponent } from './manage-dialog.component';
import { UniqueItemNameDirective } from '@hcworkspace/shared/legacy/ui';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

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
      providers: [
        provideZoneChangeDetection()
      ]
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
