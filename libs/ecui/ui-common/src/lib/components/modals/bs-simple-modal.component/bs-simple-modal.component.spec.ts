import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing";
import { TestHelper } from '../../../test-helper';
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { BaseModalData } from '../bs-base-modal';
import { BsSimpleModalComponent } from "./bs-simple-modal.component";

describe(BsSimpleModalComponent.name, () => {
  let component: BsSimpleModalComponent;
    let fixture: ComponentFixture<BsSimpleModalComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [RouterTestingModule, BsSimpleModalComponent, PrimaryButtonComponent],
            providers: [
              provideZoneChangeDetection()
            ]
        })
        .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(BsSimpleModalComponent);
        component = fixture.componentInstance;
        component.id = "bs-simple";
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('has required UI', () => {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = "Title";
      data.paragraphs = ["Paragraph"];
      data.okText = "OK";

      component.init(data);
      component.show();

      fixture.detectChanges();
      expect(document.activeElement).toBeDefined();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([component.id, `title-${component.id}`, `paragraphs-${component.id}`, `buttons-${component.id}`])).toEqual([]);
    });

    it('show modal dialogue',()=>{
        document.getElementById(`ok-${component.id}Button`).id = "id";
        fixture.detectChanges();
        component.show();
        expect(document.getElementById(`ok-${component.id}Button`)).toBeNull();
    });

    afterAll(() => {
        TestBed.resetTestingModule();
      });
});
