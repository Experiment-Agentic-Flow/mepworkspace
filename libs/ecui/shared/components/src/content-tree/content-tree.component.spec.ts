import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentTreeComponent } from './content-tree.component';
import { ContentTreeItem } from './content-tree-item';

describe('ContentTreeComponent', () => {
  let component: ContentTreeComponent;
  let fixture: ComponentFixture<ContentTreeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ContentTreeComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentTreeComponent);
    component = fixture.componentInstance;
    component.item = new ContentTreeItem('1', 'A');
    component.item.addChild(new ContentTreeItem('2', 'B'));
    fixture.detectChanges();
  });

  it('should work', () => {
    expect(component).toBeTruthy();
    expect(component.item.isChecked).toBeFalsy();
    component.checkBoxClicked(component.item);
    expect(component.item.isChecked).toBeTruthy();
  });
});