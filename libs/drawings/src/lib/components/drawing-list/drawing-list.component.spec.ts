import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

describe('DrawingListComponent', () => {

  @Component({
    selector: 'dx-data-grid',
    template: ''
  })
  class FakeGridComponent {
    @Input() dataSource: any;
    @Input() showBorders: boolean;
  }

  @Component({
    selector: 'dxi-column',
    template: ''
  })
  class FakeGridColumnComponent {
    @Input() dataField: any;

  }

  @Component({
    selector: 'dxi-editing',
    template: ''
  })
  class FakeGridEditing {
    @Input() mode: any;
    @Input() allowUpdating: any;
    @Input() useIcons: any;
    @Input() form: any;
  }

  let fixture: ComponentFixture<DrawingListComponent>;
  let component: DrawingListComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [
        DrawingListComponent,
        FakeGridComponent,
        FakeGridColumnComponent,
        FakeGridEditing
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // it('should create', () => {
  //   expect(component).toBeTruthy();
  // });

  // it('should bind the grid data source when the data source input property is modified', () => {
  //   // Arrange
  //   var expected = <any>of({});
  //   var gridComponent = fixture.debugElement
  //     .queryAll(By.directive(FakeGridComponent))
  //     .map(e => e.injector.get(FakeGridComponent))[0];

  //   // Act
  //   component.data = expected;
  //   fixture.detectChanges();

  //   // Assert
  //   expect(gridComponent.dataSource).toEqual(expected);
  // });
});
