import { Component, OnInit } from '@angular/core';
import { ItemManagerViewModel } from '../../models/item-manager.model';
import { ContentPaneComponent } from '../../components/content-pane/content-pane.component';
import { NgbModal, ModalDismissReasons, NgbModalOptions} from '@ng-bootstrap/ng-bootstrap';
import { ModalAddNewComponent } from '../../components/modal-add-new/modal-add-new.component';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {

  alive = true;
  activeElement: string;
  activeElementUpdated: boolean;
  benignClick: boolean;
  modalOptions: NgbModalOptions;
  folders: ItemManagerViewModel[];
  itemLists: ItemManagerViewModel[];

  constructor(private modalService: NgbModal) {
    this.modalOptions = {
      centered: true,
      windowClass: 'modalAddNewContainer'
    }
  }

  ngOnInit() {
    //Test data to be replaced once the API in hooked up
    this.folders = [];
    this.folders[0] = {name: "Pipe & Tubing", id: "0", parentId: ""};
    this.folders[1] = {name: "Fittings", id: "1", parentId: ""};
    this.folders[2] = {name: "Valves", id: "2", parentId: ""};
    this.folders[3] = {name: "Nipples", id: "3", parentId: ""};
    this.folders[4] = {name: "Flanges", id: "4", parentId: ""};
    this.folders[5] = {name: "Hangers", id: "5", parentId: ""};
    this.folders[6] = {name: "Consumables", id: "6", parentId: ""};

    this.itemLists = [];
    this.itemLists[0] = {name: "Wyes", id: "7", parentId: ""};
    this.itemLists[1] = {name: "1/8 Bends", id: "8", parentId: ""};
    this.itemLists[2] = {name: "1/4 Bends", id: "9", parentId: ""};
    this.itemLists[3] = {name: "Combinations", id: "10", parentId: ""};
    this.itemLists[4] = {name: "Other Parts", id: "11", parentId: ""};

    if(this.itemLists)
      this.itemLists.sort((a,b) => (a.name > b.name) ? 1 : -1);

    if(this.folders)
      this.folders.sort((a,b) => (a.name > b.name) ? 1 : -1);
  }

  ngOnDestroy() {
    this.alive = false;
  }

  setActiveElement(id: string) {
    this.activeElement = id;
    this.activeElementUpdated = true;
  }

  resetActiveElement() {
    if(!this.activeElementUpdated && !this.benignClick)
      this.activeElement = undefined;
    this.activeElementUpdated = false;
    this.benignClick = false;
  }

  editButtonClick() {
    this.benignClick = true;
  }

  deleteButtonClick() {
    this.benignClick = true;
  }

  openModal(createType) {
    const modalRef = this.modalService.open(ModalAddNewComponent, this.modalOptions);
    modalRef.componentInstance.createType = createType;
    modalRef.result.then(
      (result) => {
        console.log("result: ", result);
      },
      (reason) => {
        console.log("reason: ", reason);
      }
    )
  }

}
