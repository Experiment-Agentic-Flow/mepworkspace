import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { ItemManagerModalComponent } from './item-manager-modal.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { UniqueItemNameStubDirective } from './unique-item-name-stub.directive';

describe('ItemManagerModalComponent', () => {
  let component: ItemManagerModalComponent;
  let fixture: ComponentFixture<ItemManagerModalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule
      ],
      declarations: [
        ItemManagerModalComponent,
        UniqueItemNameStubDirective
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
