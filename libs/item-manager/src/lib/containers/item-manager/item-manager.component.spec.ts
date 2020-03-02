import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ItemListComponent } from '../.././components/item-list/item-list.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { ItemManagerComponent } from './item-manager.component';

describe('ItemManagerComponent', () => {
  let component: ItemManagerComponent;
  let fixture: ComponentFixture<ItemManagerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule, UiCommonModule],
      declarations: [ ItemManagerComponent,
        ContentPaneComponent,
        ItemListComponent
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
