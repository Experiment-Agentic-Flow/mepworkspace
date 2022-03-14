import { Injectable } from '@angular/core';

export interface AssemblyFolder {
  ID: Number;
  ParentID: Number;
  AssemblyFolderName: String;
}

const assembliesFolders: AssemblyFolder[] = [
  {
    ID: 1,
    ParentID: -1,
    AssemblyFolderName:
      'Assemblies Head Folder looooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooong',
  },
  {
    ID: 2,
    ParentID: 1,
    AssemblyFolderName: 'Spec Driven Assemblies',
  },
  {
    ID: 3,
    ParentID: 1,
    AssemblyFolderName: 'Non-Spec Driven Assemblies',
  },
  {
    ID: 4,
    ParentID: 1,
    AssemblyFolderName: 'Custom Assemblies',
  },
  {
    ID: 5,
    ParentID: 1,
    AssemblyFolderName: 'Other Assemblies',
  },
  {
    ID: 6,
    ParentID: 3,
    AssemblyFolderName: 'Carbon',
  },
  {
    ID: 7,
    ParentID: 5,
    AssemblyFolderName: 'Emergency',
  },
  {
    ID: 8,
    ParentID: 4,
    AssemblyFolderName: 'Equipment',
  },
  {
    ID: 9,
    ParentID: 3,
    AssemblyFolderName: 'Bronze',
  },
  {
    ID: 10,
    ParentID: 2,
    AssemblyFolderName: 'LED',
  },
  {
    ID: 11,
    ParentID: 5,
    AssemblyFolderName: 'Cables',
  },
  {
    ID: 12,
    ParentID: 8,
    AssemblyFolderName: 'Equipment 1',
  },
  {
    ID: 13,
    ParentID: 10,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 36,
    ParentID: 13,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 37,
    ParentID: 36,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 38,
    ParentID: 37,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 39,
    ParentID: 38,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 40,
    ParentID: 39,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 41,
    ParentID: 40,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 42,
    ParentID: 41,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 43,
    ParentID: 42,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 44,
    ParentID: 43,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 45,
    ParentID: 44,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 46,
    ParentID: 45,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 47,
    ParentID: 46,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 48,
    ParentID: 47,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 49,
    ParentID: 48,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 50,
    ParentID: 49,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 51,
    ParentID: 50,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 52,
    ParentID: 51,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 53,
    ParentID: 52,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 54,
    ParentID: 53,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 55,
    ParentID: 54,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 56,
    ParentID: 55,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    ID: 14,
    ParentID: 10,
    AssemblyFolderName: 'Linear Surface',
  },
  {
    ID: 15,
    ParentID: 10,
    AssemblyFolderName: 'Linear Recessed',
  },
  {
    ID: 16,
    ParentID: 10,
    AssemblyFolderName: 'Outdoor',
  },
  {
    ID: 17,
    ParentID: 9,
    AssemblyFolderName: 'Bronze 1',
  },
  {
    ID: 18,
    ParentID: 9,
    AssemblyFolderName: 'Bronze 2',
  },
  {
    ID: 19,
    ParentID: 9,
    AssemblyFolderName: 'Bronze 3',
  },
  {
    ID: 20,
    ParentID: 8,
    AssemblyFolderName: 'Equipment 2',
  },
  {
    ID: 21,
    ParentID: 6,
    AssemblyFolderName: ' Carbon 1',
  },
  {
    ID: 22,
    ParentID: 6,
    AssemblyFolderName: 'Carbon 2',
  },
  {
    ID: 23,
    ParentID: 6,
    AssemblyFolderName: 'Carbon 3',
  },
  {
    ID: 24,
    ParentID: 6,
    AssemblyFolderName: 'Carbon 4',
  },
  {
    ID: 25,
    ParentID: 6,
    AssemblyFolderName: 'Carbon 5',
  },
  {
    ID: 26,
    ParentID: 5,
    AssemblyFolderName: 'Supports',
  },
  {
    ID: 27,
    ParentID: 5,
    AssemblyFolderName: 'Wiring Devices',
  },
  {
    ID: 28,
    ParentID: 6,
    AssemblyFolderName: 'Carbon Steel',
  },
  {
    ID: 29,
    ParentID: 28,
    AssemblyFolderName: 'CS 1',
  },
  {
    ID: 30,
    ParentID: 5,
    AssemblyFolderName: 'Special Wiring Devices',
  },
  {
    ID: 31,
    ParentID: 7,
    AssemblyFolderName: 'Emergency Folder 1',
  },
  {
    ID: 32,
    ParentID: 31,
    AssemblyFolderName: 'Emergency Folder 2',
  },
  {
    ID: 33,
    ParentID: 32,
    AssemblyFolderName: 'Emergency Folder 3',
  },
  {
    ID: 34,
    ParentID: 33,
    AssemblyFolderName: 'Emergency Folder 4',
  },
  {
    ID: 35,
    ParentID: 34,
    AssemblyFolderName: 'Emergency Folder 5',
  },
];

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  getAssembliesFolders(): AssemblyFolder[] {
    return assembliesFolders;
  }
}
