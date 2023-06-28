import { Component, OnInit } from '@angular/core';

interface OverrideDesignAllowanceType {
  name: string;
  value: string;
}

@Component({
  selector: 'mep-cable-length',
  templateUrl: './cable-length.component.html',
  styleUrls: ['./cable-length.component.scss'],
})
export class CableLengthComponent implements OnInit {

  public overriding: boolean = true;
  public OverrideDesignAllowanceTypes: OverrideDesignAllowanceType[] = [
    { name: "Percentage", value: "not ngrx - %" },
    { name: "Metres", value: "not ngrx - m" }
  ];


  title = 'CableLength';

  constructor() {}

  ngOnInit(): void {}
}
