import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component, Directive } from '@angular/core';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { DrawingListViewModel } from './drawing-list.model';
import { of } from 'rxjs';

describe('DrawingListComponent', () => {

  @Component({
    selector: 'dx-data-grid',
    template: ''
  })
  class GridStubComponent {
    @Input() dataSource: any;
    @Input() showBorders: boolean;
    @Input() hoverStateEnabled: boolean;
  }

  @Component({
    selector: 'dxi-column',
    template: ''
  })
  class GridColumnStubComponent {
    @Input() dataField: any;
    @Input() cellTemplate: any;
    @Input() allowEditing: any;
    @Input() allowSorting: any;
    @Input() caption: any;
  }

  @Component({
    selector: 'dxo-editing',
    template: ''
  })
  class GridEditStubComponent {
    @Input() mode: any;
    @Input() allowUpdating: any;
    @Input() useIcons: any;
    @Input() form: any;
  }

  @Directive({
    selector: '[dxTemplate]',
  })
  class TemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  let fixture: ComponentFixture<DrawingListComponent>;
  let subject: DrawingListComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule],
      declarations: [
        DrawingListComponent,
        GridStubComponent,
        GridColumnStubComponent,
        GridEditStubComponent,
        TemplateStubDirective
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should map the incoming drawings to drawing view models when the data input property is set', () => {
    // Arrange
    const gridComponent = fixture.debugElement
      .queryAll(By.directive(GridStubComponent))
      .map(e => e.injector.get(GridStubComponent))[0];

    // Act
    subject.drawings = <any>[{}]
    fixture.detectChanges();
    
    // Assert
    expect(gridComponent.dataSource[0]).toEqual(jasmine.any(DrawingListViewModel));
  });

  describe('template', () => {
    it('should bind the grid data source when the drawings input property is set', () => {
      // Arrange
      const gridComponent = fixture.debugElement
        .queryAll(By.directive(GridStubComponent))
        .map(e => e.injector.get(GridStubComponent))[0];
  
      // Act
      subject.drawings = <any>[]
      fixture.detectChanges(); 
  
      // Assert
      expect(gridComponent.dataSource).toBeDefined();
    });
  });
});
