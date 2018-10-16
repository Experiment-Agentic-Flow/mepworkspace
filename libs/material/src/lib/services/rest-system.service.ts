import { Injectable } from '@angular/core';
import { System } from '../models/system.model';
import { Material } from '../models/material.model';
import { Joint } from '../models/joint.model';

@Injectable({
  providedIn: 'root'
})
export class RestSystemService {

  getSystems(): System[] {
    return systems
  }
  getMaterials(): Material[] {
    return materials
  }

  getJoints(): Joint[] {
    return joints
  }
  constructor() { }
}


let systems: System[] = [
  { id: 0, name: "Acid Waste, Above Ground", color: "red" },
  { id: 1, name: "Acid Waste, Under Ground", color: "red" },
  { id: 2, name: "Chemical Feed", color: "red" },
  { id: 3, name: "Chilled Water Return", color: "lime"  },
  { id: 4, name: "Chilled Water Supply", color: "blue"  },
  { id: 5, name: "Compressed Air", color: "yellow"  },
  { id: 6, name: "Condensate Drain", color: "#FF7FBF"  },
  { id: 7, name: "Condenser Water", color: "#007F02"  },
  { id: 8, name: "Grease, Under Ground", color: "black"  },
  { id: 9, name: "Heating Hot Water, Return", color: "blue"  },
  { id: 10, name: "Heating Hot Water, Supply", color: "red"  },
  { id: 11, name: "Medical Gas", color: "#007F02"  },
  { id: 12, name: "Natural Gas, Above Ground", color: "yellow"  },
  { id: 13, name: "Natural Gas, Under Ground", color: "#FF007F"  },
  { id: 14, name: "Potable Water, Cold", color: "#007FFF"  },
  { id: 15, name: "Potable Water, Hot", color: "#FF0002"  },
  { id: 16, name: "Potable Water, Under Ground", color: "#007FFF"  },
  { id: 17, name: "Refrigeration", color: "red"  },
  { id: 18, name: "Sanitary Vent", color: "black"  },
  { id: 19, name: "Sanitary Waste, Above Ground", color: "#7F7F42"  },
  { id: 20, name: "Sanitary Waste, Under Ground", color: "#427F7F"  },
  { id: 21, name: "Steam, Condensate", color: "black"  },
  { id: 22, name: "Steam, High Pressure", color: "#FF7F42"  },
  { id: 23, name: "Steam, Low Pressure", color: "lime"  },
  { id: 24, name: "Steam, Medium Pressure", color: "black"  },
  { id: 25, name: "Storm, Above Ground", color: "#00FFFF"  },
  { id: 26, name: "Storm, Under Ground", color: "#007F02"  },
  { id: 27, name: "Water Main, Under Ground", color: "aqua"  }
];

//images pending
let materials: Material[] = [
  { materialId: 0, materialName: "Aluminium" },
  { materialId: 1, materialName: "Brass" },
  { materialId: 2, materialName: "Carbon Steel" },
  { materialId: 3, materialName: "Cast Iron" },
  { materialId: 4, materialName: "Copper" },
  { materialId: 5, materialName: "CPVC" },
  { materialId: 6, materialName: "Ductile Iron" },
  { materialId: 7, materialName: "Glass" },
  { materialId: 8, materialName: "HDPE" },
  { materialId: 9, materialName: "Polyethylene" },
  { materialId: 10, materialName: "Polypropylene" },
  { materialId: 11, materialName: "PVC" },
  { materialId: 12, materialName: "PVDF" },
  { materialId: 13, materialName: "Stainless Steel" }
];


let joints: Joint[] = [
  { jointId: 0, jointName: "Buttweld" },
  { jointId: 1, jointName: "Corrigated Tubing" },
  { jointId: 2, jointName: "Crimp/Expansion Sleeve" },
  { jointId: 3, jointName: "Flare" },
  { jointId: 4, jointName: "Grooved" },
  { jointId: 5, jointName: "Mechanical Joint" },
  { jointId: 6, jointName: "No-Hub" },
  { jointId: 7, jointName: "Push Joint" },
  { jointId: 8, jointName: "Service Weight Gasketed" },
  { jointId: 9, jointName: "Socketweld" },
  { jointId: 10, jointName: "Solvent Cement" },
  { jointId: 11, jointName: "Stablok or Fusion" },
  { jointId: 12, jointName: "Sweat" },
  { jointId: 13, jointName: "Threaded" },
];