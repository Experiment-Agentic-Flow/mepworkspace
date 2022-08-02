import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from "@angular/router/testing"
// tslint:disable-next-line: nx-enforce-module-boundaries
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { BsSimpleModalComponent } from "./bs-simple-modal.component";
import { PrimaryButtonComponent } from '../../buttons/primary-button/primary-button.component';
import { BaseModalData } from '../bs-base-modal';

describe(BsSimpleModalComponent.name, () => {
  let component: BsSimpleModalComponent;
    let fixture: ComponentFixture<BsSimpleModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ BsSimpleModalComponent, PrimaryButtonComponent ],
            imports: [MatIconModule, RouterTestingModule]
        })
        .compileComponents();
    }));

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
      helper.mustHaveIds([component.id, `title-${component.id}`, `paragraphs-${component.id}`, `buttons-${component.id}`]);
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
