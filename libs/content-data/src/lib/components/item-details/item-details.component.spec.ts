import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsComponent } from './item-details.component';
import { DevExtremeModule } from 'devextreme-angular';
import { BusyDirective } from '@hcworkspace/utils-common';

describe('ItemDetailsComponent', () => {
  let component: ItemDetailsComponent;
  let fixture: ComponentFixture<ItemDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ItemDetailsComponent, BusyDirective]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set noDataDetailsText$ on init', () => {
    expect(component.noDataDetailsText$).toBeDefined();

    const emits = [];
    component.noDataDetailsText$.subscribe(text => emits.push(text));

    expect(emits.length).toBe(1);
    expect(emits).toEqual(['Please select an item to show more details']);
  });
});
