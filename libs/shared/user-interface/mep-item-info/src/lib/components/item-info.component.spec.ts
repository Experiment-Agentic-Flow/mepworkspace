import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemInfoComponent } from './item-info.component';
import { ItemInfo } from '../models/item-info.model';
import { By } from '@angular/platform-browser';
import { ChangeDetectionStrategy, provideZoneChangeDetection } from '@angular/core';

describe('ItemInfoComponent', () => {
  let component: ItemInfoComponent;
  let fixture: ComponentFixture<ItemInfoComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemInfoComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .overrideComponent(ItemInfoComponent, {
        set: { changeDetection: ChangeDetectionStrategy.Default },
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show item info title', () => {
    component.title = 'Test title';
    fixture.detectChanges();

    const title = fixture.debugElement.query(By.css('.item-info-container > .header > .title'))
      .nativeElement as HTMLDivElement;
    expect(title.innerHTML).toContain('Test title');
  });

  it('should show list of item information', () => {
    component.items = [
      {
        fieldName: 'field-name-1',
        fieldValue: 'field-value-1',
      },
      {
        fieldName: 'field-name-2',
        fieldValue: 'field-value-2',
      },
    ] as ItemInfo[];
    fixture.detectChanges();

    const details = fixture.debugElement.queryAll(By.css('.item-info-container > .details > .detail'));

    expect((details[0].query(By.css('.label')).nativeElement as HTMLDivElement).innerHTML).toContain(
      component.items[0].fieldName
    );
    expect((details[0].query(By.css('.value')).nativeElement as HTMLDivElement).innerHTML).toContain(
      component.items[0].fieldValue
    );
    expect((details[1].query(By.css('.label')).nativeElement as HTMLDivElement).innerHTML).toContain(
      component.items[1].fieldName
    );
    expect((details[1].query(By.css('.value')).nativeElement as HTMLDivElement).innerHTML).toContain(
      component.items[1].fieldValue
    );
  });

  it('should emit close click event', () => {
    jest.spyOn(component.closeClick, 'emit');
    const closeButton = fixture.debugElement.query(
      By.css('.item-info-container > .header > .close-icon > .close-icon-button')
    ).nativeElement as HTMLButtonElement;
    closeButton.click();

    expect(component.closeClick.emit).toHaveBeenCalled();
  });
});
