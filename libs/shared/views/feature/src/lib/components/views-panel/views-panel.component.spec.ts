import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ViewsPanelComponent } from './views-panel.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('AnnotationFiltersPanelComponent', () => {
  let component: ViewsPanelComponent;
  let fixture: ComponentFixture<ViewsPanelComponent>;
  const viewsListMock = [
    {
      "id": "1",
      "ViewPort": "",
      "estimateJobId": "",
      "comapnyId": "",
      "creationDate": "",
      "drawingId": "",
      "name": "name1",
      "userId": "",
      "userName": "",
      "linkedViewId": "",
      "annotationGroupId": ""
    },
    {
      "id": "1",
      "ViewPort": "",
      "estimateJobId": "",
      "comapnyId": "",
      "creationDate": "",
      "drawingId": "",
      "name": "name2",
      "userId": "",
      "userName": "",
      "linkedViewId": "",
      "annotationGroupId": ""
    },
    {
      "id": "1",
      "ViewPort": "",
      "estimateJobId": "",
      "comapnyId": "",
      "creationDate": "",
      "drawingId": "",
      "name": "NAME3",
      "userId": "",
      "userName": "",
      "linkedViewId": "",
      "annotationGroupId": ""
    }
  ]
  
  beforeEach(async () => {
    
    await TestBed.configureTestingModule({
      declarations: [ViewsPanelComponent],
      imports: [FormsModule, ReactiveFormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onSubmit', () => {
    it('should return false if view name is not unique', () => {
      const control = {
        value: 'name1',
        setErrors: () => {}
      }
      spyOn(component, 'isViewNameUnique');
      component.onSubmit(<any>control)
      expect(component.isViewNameUnique).toHaveBeenCalledWith(<any>control);
    });
  })

  describe('isViewNameUnique', () => {
    it('should return false if view name is not unique', () => {
      const control = {
        value: 'name1',
        setErrors: () => {}
      }
      spyOn(control, 'setErrors');
      component.viewsList = viewsListMock;
      const isUnique = component.isViewNameUnique(<any>control);

      expect(control.setErrors).toHaveBeenCalledWith({duplicate: true});
      expect(isUnique).toBe(false);

    });

    it('should return true if view name is unique', () => {
      const control = {
        value: 'name3',
        setErrors: () => {}
      }
      spyOn(control, 'setErrors');
      component.viewsList = viewsListMock;
      const isUnique = component.isViewNameUnique(<any>control);

      expect(control.setErrors).toHaveBeenCalledWith(null);
      expect(isUnique).toBe(true);

    });
  })
});
