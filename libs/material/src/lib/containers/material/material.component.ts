import { SystemMaterial } from './../../models/systemmaterial.model';
import { Component, OnInit } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit {

  systemsMaterialList: Array<SystemMaterial>;

  constructor(private restSystemService: RestSystemService) {
    this.systemsMaterialList = new Array<SystemMaterial>();
   }

  ngOnInit() {
  }

}
