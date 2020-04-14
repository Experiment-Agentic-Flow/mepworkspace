import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemListCardComponent } from './list-card.component';
import { By } from '@angular/platform-browser';

describe('ListCardComponent', () => {
  let component: ItemListCardComponent;
  let fixture: ComponentFixture<ItemListCardComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemListCardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemListCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the specified trimble icon', () => {
    component.icon = "specified-icon"
    fixture.detectChanges();

    const iconElement = fixture.debugElement.query(By.css('.specified-icon')).nativeElement;
    expect(iconElement).not.toBeNull();
  });

  it('should display the specified text', () => {
    component.text = "specified text"
    fixture.detectChanges();

    const displayedText = fixture.debugElement.query(By.css('.card-text')).nativeElement.textContent;
    expect(displayedText).toEqual('specified text');
  });
});
