import { ProjectDto } from '../models/dto/project';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ProjectDetails } from '../models/dto/project-details';

/**
 * Interface for the 'Projects' data used in
 *  - ProjectsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

export interface ProjectsState {
  list: ProjectDto[]; // list of Projects; analogous to a sql normalized table
  selectedId?: string | number; // which Projects record has been selected
  loaded: boolean; // has the Projects list been loaded
  error?: any; // last none error (if any)
  projectType?: ProjectTypeDto[];
  createdProject?: ProjectDto;
  projectDetails: ProjectDetails;
  projectUpdateError?: any;
  projectUpdated?: ProjectDto;
  createProjectError?: any;
  projectDetailsError?: any;
  connectLicenses?: any[];
}
