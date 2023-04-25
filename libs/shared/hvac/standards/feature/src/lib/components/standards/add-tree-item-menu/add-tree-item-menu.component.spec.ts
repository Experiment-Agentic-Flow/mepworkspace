import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { AddTreeItemMenuComponent } from './add-tree-item-menu.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { UniqueItemNameDirective } from '@hcworkspace/shared/legacy/ui';

describe('EditDialogComponent', () => {
  let component: AddTreeItemMenuComponent;
  let fixture: ComponentFixture<AddTreeItemMenuComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule
      ],
      declarations: [
        AddTreeItemMenuComponent,
        UniqueItemNameDirective
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTreeItemMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
