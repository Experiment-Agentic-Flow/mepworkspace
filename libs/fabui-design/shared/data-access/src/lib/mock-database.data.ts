/**
 * Mock Database
 * 
 * This file contains all mock data for development and testing.
 * Data is organized into separate arrays for each entity type.
 * 
 * Total Mock Data:
 * - 10 Workers
 * - 6 Projects (updated with extended fields)
 * - 8 Work Packages
 * - 8 Tasks
 */

import { Worker } from './models/worker.model';
import { Project, ProjectStatus, ProjectPriority } from './models/project.model';
import { WorkPackage } from './models/work-package.model';
import { Task } from './models/task.model';
import { MockDatabase } from './models/mock-database.model';

// ==================== WORKERS ====================

export const MOCK_WORKERS: Worker[] = [
  {
    id: 'WRK-001',
    name: 'John Smith',
    initials: 'JS',
    email: 'john.smith@example.com',
    // phone: '+1-555-0101',
    role: 'Electrician',
    active: true,
  },
  {
    id: 'WRK-002',
    name: 'Sarah Johnson',
    initials: 'SJ',
    email: 'sarah.johnson@example.com',
    // phone: '+1-555-0102',
    role: 'Plumber',
    active: true,
  },
  {
    id: 'WRK-003',
    name: 'Michael Chen',
    initials: 'MC',
    email: 'michael.chen@example.com',
    // phone: '+1-555-0103',
    role: 'HVAC Technician',
    active: true,
  },
  {
    id: 'WRK-004',
    name: 'Emily Davis',
    initials: 'ED',
    email: 'emily.davis@example.com',
    // phone: '+1-555-0104',
    role: 'General Contractor',
    active: true,
  },
  {
    id: 'WRK-005',
    name: 'David Wilson',
    initials: 'DW',
    email: 'david.wilson@example.com',
    // phone: '+1-555-0105',
    role: 'Project Manager',
    active: true,
  },
  {
    id: 'WRK-006',
    name: 'Jessica Martinez',
    initials: 'JM',
    email: 'jessica.martinez@example.com',
    role: 'Welder',
    active: false,
  },
  {
    id: 'WRK-007',
    name: 'Robert Taylor',
    initials: 'RT',
    email: 'robert.taylor@example.com',
    // phone: '+1-555-0107',
    role: 'Carpenter',
    active: true,
  },
  {
    id: 'WRK-008',
    name: 'Amanda Brown',
    initials: 'AB',
    email: 'amanda.brown@example.com',
    // phone: '+1-555-0108',
    role: 'Site Supervisor',
    active: true,
  },
  {
    id: 'WRK-009',
    name: 'Christopher Lee',
    initials: 'CL',
    email: 'chris.lee@example.com',
    // phone: '+1-555-0109',
    role: 'Quality Inspector',
    active: true,
  },
  {
    id: 'WRK-010',
    name: 'Jennifer Garcia',
    initials: 'JG',
    email: 'jennifer.garcia@example.com',
    // phone: '+1-555-0110',
    role: 'Safety Officer',
    active: true,
  },
];

// ==================== PROJECTS ====================

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'PROJ-001',
    name: 'Downtown Office Complex',
    number: 'NYC-2024-001',
    prefix: 'NYC',
    sequence: '2024',
    suffix: '001',
    description: 'Complete MEP installation for new 12-story office building in downtown financial district. High-profile project requiring premium finishes and advanced HVAC systems.',
    location: 'Downtown, District 1',
    status: ProjectStatus.Active,
    priority: ProjectPriority.High,
    startDate: new Date('2024-01-15T00:00:00Z'),
    estimatedCompletion: new Date('2024-12-31T00:00:00Z'),
    materialType: 'mixed',
    budget: 2500000,
    spent: 1200000,
    completion: 65,
    teamSize: 24,
    projectManager: 'Amanda Brown',
    foreman: 'John Smith',
    generalContractor: 'BuildTech Construction Inc.',
    projectPhoto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    color: '#0e416c',
    tags: ['Commercial', 'High Priority', 'Electrical', 'HVAC'],
    buildingType: 'commercial',
    projectType: 'Mechanical', // Office building with mechanical systems
    createdAt: new Date('2023-12-01T10:00:00Z'),
    lastModifiedAt: new Date('2024-11-10T15:30:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '1250 Financial Plaza Drive',
    shippingCity: 'New York',
    shippingProvinceState: 'NY',
    shippingPostalCode: '10004',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-002',
    name: 'Industrial Warehouse Facility',
    number: 'CHI-2024-002',
    prefix: 'CHI',
    sequence: '2024',
    suffix: '002',
    description: 'Full MEP fit-out for 150,000 sq ft warehouse with specialized cooling systems for temperature-sensitive storage.',
    location: 'Industrial Park, Sector 7',
    status: ProjectStatus.Active,
    priority: ProjectPriority.Medium,
    startDate: new Date('2024-03-01T00:00:00Z'),
    estimatedCompletion: new Date('2024-08-31T00:00:00Z'),
    materialType: 'steel',
    budget: 1800000,
    spent: 950000,
    completion: 45,
    teamSize: 18,
    projectManager: 'David Wilson',
    foreman: 'Michael Chen',
    generalContractor: 'Industrial Builders LLC',
    projectPhoto: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80',
    color: '#1565c0',
    tags: ['Industrial', 'Plumbing', 'Electrical', 'Steel Frame'],
    buildingType: 'industrial',
    projectType: 'HVAC', // Warehouse with specialized cooling - HVAC focused
    createdAt: new Date('2024-02-15T11:00:00Z'),
    lastModifiedAt: new Date('2024-11-11T10:00:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '8450 Industrial Boulevard',
    shippingCity: 'Chicago',
    shippingProvinceState: 'IL',
    shippingPostalCode: '60601',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-003',
    name: 'Medical Center Expansion',
    number: 'BOS-2024-003',
    prefix: 'BOS',
    sequence: '2024',
    suffix: '003',
    description: 'Critical MEP systems for new hospital wing including emergency power, medical gas systems, and infection control HVAC.',
    location: 'Medical District, Building C',
    status: ProjectStatus.Planning,
    priority: ProjectPriority.Critical,
    startDate: new Date('2024-12-01T00:00:00Z'),
    estimatedCompletion: new Date('2025-09-30T00:00:00Z'),
    materialType: 'mechanical',
    budget: 3200000,
    spent: 250000,
    completion: 8,
    teamSize: 32,
    projectManager: 'Amanda Brown',
    foreman: 'Robert Taylor',
    generalContractor: 'MedBuild Construction Group',
    projectPhoto: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80',
    color: '#6b46c1',
    tags: ['Healthcare', 'Critical', 'Emergency Power', 'Medical Gas'],
    buildingType: 'infrastructure',
    projectType: 'Fire Protection',
    createdAt: new Date('2024-10-01T09:00:00Z'),
    lastModifiedAt: new Date('2024-11-08T14:20:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '2750 Medical Center Parkway',
    shippingCity: 'Boston',
    shippingProvinceState: 'MA',
    shippingPostalCode: '02115',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-004',
    name: 'Retail Shopping Center',
    number: 'LAX-2024-004',
    prefix: 'LAX',
    sequence: '2024',
    suffix: '004',
    description: 'MEP infrastructure upgrade for 75-store shopping center including new HVAC zones, upgraded electrical service, and fire suppression.',
    location: 'Shopping District, Zone 5',
    status: ProjectStatus.OnHold,
    priority: ProjectPriority.Low,
    startDate: new Date('2024-05-01T00:00:00Z'),
    estimatedCompletion: new Date('2024-11-30T00:00:00Z'),
    materialType: 'mixed',
    budget: 1450000,
    spent: 580000,
    completion: 35,
    teamSize: 14,
    projectManager: 'David Wilson',
    foreman: 'Sarah Johnson',
    generalContractor: 'Retail Development Co.',
    color: '#f57c00',
    tags: ['Retail', 'Renovation', 'On Hold', 'HVAC Upgrade'],
    buildingType: 'commercial',
    projectType: 'HVAC', // Shopping center HVAC upgrade - another HVAC project
    createdAt: new Date('2024-04-01T10:30:00Z'),
    lastModifiedAt: new Date('2024-07-15T16:45:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '5500 Commerce Plaza',
    shippingCity: 'Los Angeles',
    shippingProvinceState: 'CA',
    shippingPostalCode: '90012',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-005',
    name: 'Luxury Apartment Complex',
    number: 'SEA-2024-005',
    prefix: 'SEA',
    sequence: '2024',
    suffix: '005',
    description: 'Complete MEP systems for 200-unit high-rise residential building with pool, fitness center, and parking garage.',
    location: 'Riverside District, Tower A',
    status: ProjectStatus.Active,
    priority: ProjectPriority.Medium,
    startDate: new Date('2024-02-15T00:00:00Z'),
    estimatedCompletion: new Date('2025-01-31T00:00:00Z'),
    materialType: 'piping',
    budget: 2100000,
    spent: 1450000,
    completion: 72,
    teamSize: 21,
    projectManager: 'Amanda Brown',
    foreman: 'Christopher Lee',
    generalContractor: 'Residential Builders Corp.',
    projectPhoto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    color: '#7b1fa2',
    tags: ['Residential', 'High-Rise', 'Plumbing', 'Pool Systems'],
    buildingType: 'residential',
    projectType: 'Plumbing', // Apartment complex with extensive plumbing
    createdAt: new Date('2024-01-10T08:00:00Z'),
    lastModifiedAt: new Date('2024-11-12T09:15:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '1800 Riverfront Drive',
    shippingCity: 'Seattle',
    shippingProvinceState: 'WA',
    shippingPostalCode: '98101',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-006',
    name: 'University Science Building',
    number: 'ATX-2023-006',
    prefix: 'ATX',
    sequence: '2023',
    suffix: '006',
    description: 'Specialized MEP for research laboratories including fume hoods, compressed air, vacuum systems, and precise temperature control.',
    location: 'University Campus, Building 7',
    status: ProjectStatus.Completed,
    priority: ProjectPriority.High,
    startDate: new Date('2023-09-01T00:00:00Z'),
    estimatedCompletion: new Date('2024-06-30T00:00:00Z'),
    actualCompletion: new Date('2024-06-15T00:00:00Z'),
    materialType: 'mechanical',
    budget: 2800000,
    spent: 2750000,
    completion: 100,
    teamSize: 28,
    projectManager: 'David Wilson',
    foreman: 'Emily Davis',
    generalContractor: 'University Construction Services',
    projectPhoto: 'https://images.unsplash.com/photo-1503594384566-461fe158e797?w=800&q=80',
    color: '#0891b2',
    tags: ['Education', 'Laboratory', 'Specialized Systems', 'Completed'],
    buildingType: 'infrastructure',
    projectType: 'Mechanical',
    createdAt: new Date('2023-08-01T10:00:00Z'),
    lastModifiedAt: new Date('2024-06-15T17:00:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '3400 University Avenue',
    shippingCity: 'Austin',
    shippingProvinceState: 'TX',
    shippingPostalCode: '78712',
    shippingCountry: 'United States',
  },
];

// Generate additional test projects for pagination testing (194 more projects = 200 total)
const generateTestProjects = (): Project[] => {
  const testProjects: Project[] = [];
  const statuses = [ProjectStatus.Active, ProjectStatus.Planning, ProjectStatus.OnHold, ProjectStatus.Completed];
  const priorities = [ProjectPriority.Low, ProjectPriority.Medium, ProjectPriority.High, ProjectPriority.Critical];
  const projectTypes = ['Mechanical', 'HVAC', 'Plumbing', 'Electrical', 'Fire Protection'];
  const materialTypes = ['steel', 'piping', 'mechanical', 'mixed'];
  const cities = ['New York', 'Chicago', 'Boston', 'Los Angeles', 'Seattle', 'Austin', 'Denver', 'Miami', 'Portland', 'Phoenix'];
  const states = ['NY', 'IL', 'MA', 'CA', 'WA', 'TX', 'CO', 'FL', 'OR', 'AZ'];
  
  // Pool of construction/building project photos from Unsplash
  const projectPhotos = [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80', // Office building
    'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80', // Industrial facility
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80', // Construction site
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80', // Hospital/Medical
    'https://images.unsplash.com/photo-1503594384566-461fe158e797?w=800&q=80', // University building
    'https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=800&q=80', // Modern architecture
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80', // Residential building
    'https://images.unsplash.com/photo-1565008576549-57569a49371d?w=800&q=80', // Shopping center
    'https://images.unsplash.com/photo-1529408632839-a54952c491e5?w=800&q=80', // Glass building
    'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80', // High-rise construction
  ];
  
  for (let i = 7; i <= 200; i++) {
    const paddedNum = String(i).padStart(3, '0');
    const statusIndex = i % statuses.length;
    const priorityIndex = i % priorities.length;
    const typeIndex = i % projectTypes.length;
    const materialIndex = i % materialTypes.length;
    const cityIndex = i % cities.length;
    const photoIndex = i % projectPhotos.length;
    
    testProjects.push({
      id: `PROJ-${paddedNum}`,
      name: `Test Project ${i}`,
      number: `TEST-2024-${paddedNum}`,
      prefix: 'TEST',
      sequence: '2024',
      suffix: paddedNum,
      description: `This is a test project ${i} for pagination testing. Contains standard MEP work.`,
      location: `${cities[cityIndex]}, District ${i % 10}`,
      status: statuses[statusIndex],
      priority: priorities[priorityIndex],
      startDate: new Date(`2024-${String((i % 12) + 1).padStart(2, '0')}-01T00:00:00Z`),
      estimatedCompletion: new Date(`2025-${String((i % 12) + 1).padStart(2, '0')}-15T00:00:00Z`),
      materialType: materialTypes[materialIndex] as 'steel' | 'piping' | 'mechanical' | 'mixed',
      budget: 500000 + (i * 10000),
      spent: (500000 + (i * 10000)) * (0.2 + (i % 8) * 0.1),
      completion: (i * 7) % 100,
      teamSize: 5 + (i % 15),
      projectManager: i % 2 === 0 ? 'Amanda Brown' : 'David Wilson',
      foreman: i % 3 === 0 ? 'John Smith' : 'Michael Chen',
      generalContractor: `Test Contractor ${i % 5}`,
      projectPhoto: projectPhotos[photoIndex],
      color: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`,
      tags: [`Project-${i}`, projectTypes[typeIndex], materialTypes[materialIndex]],
      buildingType: i % 3 === 0 ? 'commercial' : i % 3 === 1 ? 'industrial' : 'residential',
      projectType: projectTypes[typeIndex],
      createdAt: new Date(`2024-${String((i % 12) + 1).padStart(2, '0')}-01T10:00:00Z`),
      lastModifiedAt: new Date(`2024-11-${String((i % 28) + 1).padStart(2, '0')}T14:00:00Z`),
      shippingStreetAddress: `${1000 + i} Test Street`,
      shippingCity: cities[cityIndex],
      shippingProvinceState: states[cityIndex],
      shippingPostalCode: String(10000 + i),
      shippingCountry: 'United States',
    });
  }
  
  return testProjects;
};

// Combine original projects with generated test projects
MOCK_PROJECTS.push(...generateTestProjects());

// ==================== WORK PACKAGES ====================
// TODO: Fix WorkPackage mock data to match model

export const MOCK_WORK_PACKAGES: WorkPackage[] = [];
/*
[
  {
    id: 'WP-001',
    projectId: 'PROJ-001',
    project: 'Building A Construction',
    name: 'Electrical Distribution',
    description: 'Install main electrical panels and distribution throughout building',
    status: 'In Progress',
    progress: 56,
    assy: 24,
    assignedWorkerIds: ['WRK-001'],
    startDate: '2024-02-01T00:00:00Z',
    dueDate: '2024-04-30T00:00:00Z',
    tags: ['electrical', 'distribution', 'panels'],
    activeWorkers: [{ name: 'John Smith', initials: 'JS' }],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-11-10T14:00:00Z',
  },
  {
    id: 'WP-002',
    projectId: 'PROJ-001',
    name: 'HVAC Installation',
    description: 'Install HVAC units, ductwork, and control systems',
    status: 'Pending',
    assignedWorkerIds: ['WRK-003'],
    startDate: '2024-03-15T00:00:00Z',
    dueDate: '2024-05-31T00:00:00Z',
    priority: 'Medium',
    estimatedHours: 280,
    actualHours: 0,
    createdAt: '2024-01-20T09:00:00Z',
    updatedAt: '2024-02-05T11:30:00Z',
  },
  {
    id: 'WP-003',
    projectId: 'PROJ-002',
    name: 'Plumbing Rough-In',
    description: 'Install all plumbing pipes, fixtures, and drainage systems',
    status: 'In Progress',
    assignedWorkerIds: ['WRK-002'],
    startDate: '2024-02-15T00:00:00Z',
    dueDate: '2024-04-15T00:00:00Z',
    priority: 'High',
    estimatedHours: 240,
    actualHours: 145,
    createdAt: '2024-02-10T08:00:00Z',
    updatedAt: '2024-11-09T16:20:00Z',
  },
  {
    id: 'WP-004',
    projectId: 'PROJ-003',
    name: 'Fire Suppression System',
    description: 'Install sprinkler system throughout warehouse',
    status: 'In Progress',
    assignedWorkerIds: ['WRK-001'],
    startDate: '2024-03-20T00:00:00Z',
    dueDate: '2024-05-20T00:00:00Z',
    priority: 'Urgent',
    estimatedHours: 200,
    actualHours: 95,
    createdAt: '2024-03-10T10:00:00Z',
    updatedAt: '2024-11-11T10:00:00Z',
  },
  {
    id: 'WP-005',
    projectId: 'PROJ-004',
    name: 'Emergency Power Systems',
    description: 'Install backup generators and transfer switches',
    status: 'Pending',
    assignedWorkerIds: ['WRK-001'],
    startDate: '2024-12-15T00:00:00Z',
    dueDate: '2025-02-28T00:00:00Z',
    priority: 'Urgent',
    estimatedHours: 160,
    actualHours: 0,
    createdAt: '2024-10-01T09:00:00Z',
    updatedAt: '2024-10-15T14:00:00Z',
  },
  {
    id: 'WP-006',
    projectId: 'PROJ-005',
    name: 'Lighting and Controls',
    description: 'Install LED lighting throughout center with smart controls',
    status: 'On Hold',
    assignedWorkerIds: ['WRK-001'],
    startDate: '2024-06-01T00:00:00Z',
    dueDate: '2024-08-31T00:00:00Z',
    priority: 'Medium',
    estimatedHours: 140,
    actualHours: 45,
    createdAt: '2024-05-15T11:00:00Z',
    updatedAt: '2024-07-15T16:45:00Z',
  },
  {
    id: 'WP-007',
    projectId: 'PROJ-002',
    name: 'Electrical System',
    description: 'Complete electrical infrastructure for warehouse',
    status: 'Completed',
    assignedWorkerIds: ['WRK-001'],
    startDate: '2024-02-01T00:00:00Z',
    dueDate: '2024-04-01T00:00:00Z',
    priority: 'High',
    estimatedHours: 220,
    actualHours: 215,
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-04-01T17:00:00Z',
  },
  {
    id: 'WP-008',
    projectId: 'PROJ-001',
    name: 'Fire Alarm System',
    description: 'Install fire alarm panels, detectors, and notification devices',
    status: 'In Progress',
    assignedWorkerIds: ['WRK-004'],
    startDate: '2024-03-01T00:00:00Z',
    dueDate: '2024-05-15T00:00:00Z',
    priority: 'High',
    estimatedHours: 180,
    actualHours: 92,
    createdAt: '2024-02-20T09:00:00Z',
    updatedAt: '2024-11-10T13:45:00Z',
  },
];

*/

// ==================== TASKS ====================
// TODO: Fix Task mock data

export const MOCK_TASKS: Task[] = [];
/*
[
  {
    id: 'TSK-001',
    workPackageId: 'WP-001',
    name: 'Install Main Distribution Panel',
    description: 'Install and wire main 480V distribution panel in electrical room',
    status: 'Done',
    assignedTo: 'WRK-001',
    dueDate: '2024-02-07T00:00:00Z',
    completedDate: '2024-02-06T00:00:00Z',
    priority: 'High',
    estimatedHours: 24,
    actualHours: 22,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-02-06T16:30:00Z',
  },
  {
    id: 'TSK-002',
    workPackageId: 'WP-001',
    name: 'Run Conduit to Floors 1-3',
    description: 'Install conduit runs from main panel to floor distribution panels',
    status: 'In Progress',
    assignedTo: 'WRK-007',
    dueDate: '2024-02-21T00:00:00Z',
    priority: 'High',
    estimatedHours: 80,
    actualHours: 45,
    createdAt: '2024-02-05T11:00:00Z',
    updatedAt: '2024-11-10T14:00:00Z',
  },
  {
    id: 'TSK-003',
    workPackageId: 'WP-003',
    name: 'Install Water Supply Lines',
    description: 'Install domestic water supply piping throughout building',
    status: 'In Progress',
    assignedTo: 'WRK-002',
    dueDate: '2024-03-15T00:00:00Z',
    priority: 'High',
    estimatedHours: 120,
    actualHours: 72,
    createdAt: '2024-02-10T09:00:00Z',
    updatedAt: '2024-11-09T16:20:00Z',
  },
  {
    id: 'TSK-004',
    workPackageId: 'WP-003',
    name: 'Install Drainage System',
    description: 'Install waste and vent piping for all fixtures',
    status: 'Todo',
    assignedTo: 'WRK-002',
    dueDate: '2024-04-10T00:00:00Z',
    priority: 'Medium',
    estimatedHours: 80,
    actualHours: 0,
    createdAt: '2024-02-12T10:30:00Z',
    updatedAt: '2024-03-01T09:00:00Z',
  },
  {
    id: 'TSK-005',
    workPackageId: 'WP-004',
    name: 'Install Sprinkler Main',
    description: 'Install main fire sprinkler line and risers',
    status: 'In Progress',
    assignedTo: 'WRK-001',
    dueDate: '2024-04-10T00:00:00Z',
    priority: 'Urgent',
    estimatedHours: 60,
    actualHours: 35,
    createdAt: '2024-03-15T08:00:00Z',
    updatedAt: '2024-11-11T10:00:00Z',
  },
  {
    id: 'TSK-006',
    workPackageId: 'WP-004',
    name: 'Install Sprinkler Heads',
    description: 'Install and test all sprinkler heads throughout facility',
    status: 'Todo',
    assignedTo: 'WRK-007',
    dueDate: '2024-05-15T00:00:00Z',
    priority: 'High',
    estimatedHours: 100,
    actualHours: 0,
    createdAt: '2024-03-18T11:00:00Z',
    updatedAt: '2024-04-01T09:00:00Z',
  },
  {
    id: 'TSK-007',
    workPackageId: 'WP-007',
    name: 'Wire Distribution Panels',
    description: 'Complete all branch circuit wiring from panels',
    status: 'Done',
    assignedTo: 'WRK-001',
    dueDate: '2024-03-28T00:00:00Z',
    completedDate: '2024-03-27T00:00:00Z',
    priority: 'High',
    estimatedHours: 64,
    actualHours: 62,
    createdAt: '2024-03-10T10:00:00Z',
    updatedAt: '2024-03-27T17:00:00Z',
  },
  {
    id: 'TSK-008',
    workPackageId: 'WP-008',
    name: 'Install Fire Alarm Panel',
    description: 'Mount and wire main fire alarm control panel',
    status: 'In Progress',
    assignedTo: 'WRK-004',
    dueDate: '2024-03-15T00:00:00Z',
    priority: 'High',
    estimatedHours: 32,
    actualHours: 18,
    createdAt: '2024-02-25T09:00:00Z',

    updatedAt: '2024-11-10T08:45:00Z',
  },
];
*/

// ==================== MOCK DATABASE ====================

/**
 * The complete mock database object.
 * Import this to access all mock data from a single source.
 */
export const MOCK_DATABASE: MockDatabase = {
  workers: MOCK_WORKERS,
  projects: MOCK_PROJECTS,
  workPackages: MOCK_WORK_PACKAGES,
  tasks: MOCK_TASKS,
};

/**
 * Helper function to get a deep copy of the mock database.
 * Use this to prevent accidental mutations of the source data.
 */
export function getMockDatabaseCopy(): MockDatabase {
  return JSON.parse(JSON.stringify(MOCK_DATABASE));
}
