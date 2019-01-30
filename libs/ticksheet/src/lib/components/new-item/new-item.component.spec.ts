import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewItemComponent } from './new-item.component';
import { DxButtonModule, DxFormModule, DxListModule } from 'devextreme-angular';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TicksheetService } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('NewItemComponent', () => {
  let component: NewItemComponent;
  let fixture: ComponentFixture<NewItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule
      ],
      providers: [ { provide: TicksheetService, useFactory: () => ({ onItemToSearch: of() }) } ],
      declarations: [ NewItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
