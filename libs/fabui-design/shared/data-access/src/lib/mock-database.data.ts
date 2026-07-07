/**
 * Mock Database
 *
 * This file contains all mock data for development and testing.
 * Data is organized into separate arrays for each entity type.
 *
 * Total Mock Data:
 * - 10 Workers
 * - ~200 Projects (hand-built + generated for pagination; Corsa-shaped via normalizeMockProject)
 * - 8 Work Packages
 * - 8 Tasks
 */

import { Worker } from './models/worker.model';
import { Project, ProjectStatus } from './models/project.model';
import { WorkPackage } from './models/work-package.model';
import { Task } from './models/task.model';
import { MockDatabase } from './models/mock-database.model';
import { normalizeMockProject, type ProjectSeed } from './mock-project-normalize';
import { PROJECT_COLOR_PALETTE } from '@hcworkspace/fabui-design/shared/util';
// File-replaced per Angular build (dev/stg/prod); path import triggers Nx boundary — intentional for mock seeds.
// eslint-disable-next-line @nx/enforce-module-boundaries -- prototype TC IDs must track app environment replacements
import { environment } from 'apps/fabui-design/src/environments/environment';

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
    avatarColor: '#0063a3',
  },
  {
    id: 'WRK-002',
    name: 'Sarah Johnson',
    initials: 'SJ',
    email: 'sarah.johnson@example.com',
    // phone: '+1-555-0102',
    role: 'Plumber',
    active: true,
    avatarColor: '#1e8a44',
  },
  {
    id: 'WRK-003',
    name: 'Michael Chen',
    initials: 'MC',
    email: 'michael.chen@example.com',
    // phone: '+1-555-0103',
    role: 'HVAC Technician',
    active: true,
    avatarColor: '#6336a3',
  },
  {
    id: 'WRK-004',
    name: 'Emily Davis',
    initials: 'ED',
    email: 'emily.davis@example.com',
    // phone: '+1-555-0104',
    role: 'General Contractor',
    active: true,
    avatarColor: '#c4571a',
  },
  {
    id: 'WRK-005',
    name: 'David Wilson',
    initials: 'DW',
    email: 'david.wilson@example.com',
    // phone: '+1-555-0105',
    role: 'Project Manager',
    active: true,
    avatarColor: '#a31e2f',
  },
  {
    id: 'WRK-006',
    name: 'Jessica Martinez',
    initials: 'JM',
    email: 'jessica.martinez@example.com',
    role: 'Welder',
    active: false,
    avatarColor: '#1e7a8a',
  },
  {
    id: 'WRK-007',
    name: 'Robert Taylor',
    initials: 'RT',
    email: 'robert.taylor@example.com',
    // phone: '+1-555-0107',
    role: 'Carpenter',
    active: true,
    avatarColor: '#8a6a1e',
  },
  {
    id: 'WRK-008',
    name: 'Amanda Brown',
    initials: 'AB',
    email: 'amanda.brown@example.com',
    // phone: '+1-555-0108',
    role: 'Site Supervisor',
    active: true,
    avatarColor: '#2e7a6e',
  },
  {
    id: 'WRK-009',
    name: 'Christopher Lee',
    initials: 'CL',
    email: 'chris.lee@example.com',
    // phone: '+1-555-0109',
    role: 'Quality Inspector',
    active: true,
    avatarColor: '#5a3a8a',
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

/** Raw seed rows may use `Date` for convenience; `normalizeMockProject` converts to ISO strings. */
const MOCK_PROJECTS_SEED = [
  {
    id: 'PROJ-001',
    name: 'Downtown Office Complex',
    number: 'NYC-2024-001',
    prefix: 'NYC',
    sequence: '2024',
    suffix: '001',
    description:
      'Complete MEP installation for new 12-story office building in downtown financial district. High-profile project requiring premium finishes and advanced HVAC systems.',
    location: 'Downtown, District 1',
    status: ProjectStatus.Active,
    startDate: new Date('2024-01-15T00:00:00Z'),
    estimatedCompletion: new Date('2024-12-31T00:00:00Z'),
    budget: 2500000,
    spent: 1200000,
    completion: 65,
    teamSize: 24,
    projectManager: 'Amanda Brown',
    foreman: 'John Smith',
    superintendent: 'Thomas Garcia',
    generalContractor: 'BuildTech Construction Inc.',
    projectPhoto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[0],
    // Trimble Connect project UUID from environment (staging for localhost / dev; prod in prod build)
    trimbleConnectProjectId:
      environment.protoTcProjectMap?.['PROJ-001']?.projectId ?? 'yo3lngPShY4',
    trimbleConnectProjectName: 'Downtown Office Complex',
    trimbleConnectMode: 'link' as const,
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
    description:
      'Full MEP fit-out for 150,000 sq ft warehouse with specialized cooling systems for temperature-sensitive storage.',
    location: 'Industrial Park, Sector 7',
    status: ProjectStatus.Active,
    startDate: new Date('2024-03-01T00:00:00Z'),
    estimatedCompletion: new Date('2024-08-31T00:00:00Z'),
    budget: 1800000,
    spent: 950000,
    completion: 45,
    teamSize: 18,
    projectManager: 'David Wilson',
    foreman: 'Michael Chen',
    superintendent: 'Richard Martinez',
    generalContractor: 'Industrial Builders LLC',
    projectPhoto: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[1],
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
    description:
      'Critical MEP systems for new hospital wing including emergency power, medical gas systems, and infection control HVAC.',
    location: 'Medical District, Building C',
    status: ProjectStatus.Planning,
    startDate: new Date('2024-12-01T00:00:00Z'),
    estimatedCompletion: new Date('2025-09-30T00:00:00Z'),
    budget: 3200000,
    spent: 250000,
    completion: 8,
    teamSize: 32,
    projectManager: 'Amanda Brown',
    foreman: 'Robert Taylor',
    superintendent: 'Thomas Garcia',
    generalContractor: 'MedBuild Construction Group',
    projectPhoto: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[2],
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
    description:
      'MEP infrastructure upgrade for 75-store shopping center including new HVAC zones, upgraded electrical service, and fire suppression.',
    location: 'Shopping District, Zone 5',
    status: ProjectStatus.OnHold,
    startDate: new Date('2024-05-01T00:00:00Z'),
    estimatedCompletion: new Date('2024-11-30T00:00:00Z'),
    budget: 1450000,
    spent: 580000,
    completion: 35,
    teamSize: 14,
    projectManager: 'David Wilson',
    foreman: 'Sarah Johnson',
    superintendent: 'Richard Martinez',
    generalContractor: 'Retail Development Co.',
    color: PROJECT_COLOR_PALETTE[3],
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
    description:
      'Complete MEP systems for 200-unit high-rise residential building with pool, fitness center, and parking garage.',
    location: 'Riverside District, Tower A',
    status: ProjectStatus.Active,
    startDate: new Date('2024-02-15T00:00:00Z'),
    estimatedCompletion: new Date('2025-01-31T00:00:00Z'),
    budget: 2100000,
    spent: 1450000,
    completion: 72,
    teamSize: 21,
    projectManager: 'Amanda Brown',
    foreman: 'Christopher Lee',
    superintendent: 'James Anderson',
    generalContractor: 'Residential Builders Corp.',
    projectPhoto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[4],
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
    description:
      'Specialized MEP for research laboratories including fume hoods, compressed air, vacuum systems, and precise temperature control.',
    location: 'University Campus, Building 7',
    status: ProjectStatus.Active,
    startDate: new Date('2026-04-01T00:00:00Z'),
    estimatedCompletion: new Date('2027-03-31T00:00:00Z'),
    actualCompletion: undefined,
    budget: 2800000,
    spent: 140000,
    completion: 5,
    teamSize: 8,
    projectManager: 'David Wilson',
    foreman: 'Emily Davis',
    superintendent: 'Richard Martinez',
    generalContractor: 'University Construction Services',
    projectPhoto: 'https://images.unsplash.com/photo-1503594384566-461fe158e797?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[10],
    trimbleConnectProjectId:
      environment.protoTcProjectMap?.['PROJ-006']?.projectId ?? 'fw1diuMv6YY',
    trimbleConnectProjectName: 'University Science Building',
    trimbleConnectMode: 'link' as const,
    tags: ['Education', 'Laboratory', 'Specialized Systems', 'Phase 1'],
    buildingType: 'infrastructure',
    projectType: 'Mechanical',
    createdAt: new Date('2026-03-15T10:00:00Z'),
    lastModifiedAt: new Date('2026-04-01T09:00:00Z'),
    // Proper Address Fields
    shippingStreetAddress: '3400 University Avenue',
    shippingCity: 'Austin',
    shippingProvinceState: 'TX',
    shippingPostalCode: '78712',
    shippingCountry: 'United States',
  },
  // ==================== WORK PACKAGE PROJECTS (PROJ-007 to PROJ-012) ====================
  // These projects have work packages assigned to them
  {
    id: 'PROJ-007',
    name: 'General Hospital',
    number: 'GH-2024-007',
    prefix: 'GH',
    sequence: '2024',
    suffix: '007',
    description:
      'General Hospital HVAC and plumbing renovation. Major infrastructure upgrade including new mechanical systems, plumbing overhaul, and HVAC modernization.',
    location: 'Healthcare District, Building A',
    status: ProjectStatus.Active,
    startDate: new Date('2024-02-01T00:00:00Z'),
    estimatedCompletion: new Date('2025-06-30T00:00:00Z'),
    budget: 3500000,
    spent: 1750000,
    completion: 48,
    teamSize: 35,
    projectManager: 'Amanda Brown',
    foreman: 'John Smith',
    superintendent: 'Thomas Garcia',
    generalContractor: 'Healthcare Builders Inc.',
    projectPhoto: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[6],
    trimbleConnectProjectId: 'TC-2024-004',
    trimbleConnectProjectName: 'Central Hospital Wing B',
    trimbleConnectMode: 'link' as const,
    tags: ['Healthcare', 'HVAC', 'Plumbing', 'Renovation'],
    buildingType: 'infrastructure',
    projectType: 'Mechanical',
    createdAt: new Date('2024-01-15T10:00:00Z'),
    lastModifiedAt: new Date('2024-11-10T15:30:00Z'),
    shippingStreetAddress: '500 Medical Center Drive',
    shippingCity: 'Chicago',
    shippingProvinceState: 'IL',
    shippingPostalCode: '60612',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-008',
    name: 'Tech Center North',
    number: 'TCN-2024-008',
    prefix: 'TCN',
    sequence: '2024',
    suffix: '008',
    description:
      'Tech Center North commercial building. Modern office complex with advanced HVAC systems, server room cooling, and sustainable energy solutions.',
    location: 'Tech Park, Building 3',
    status: ProjectStatus.Active,
    startDate: new Date('2024-03-15T00:00:00Z'),
    estimatedCompletion: new Date('2025-03-31T00:00:00Z'),
    budget: 2800000,
    spent: 1120000,
    completion: 38,
    teamSize: 22,
    projectManager: 'David Wilson',
    foreman: 'Michael Chen',
    superintendent: 'Richard Martinez',
    generalContractor: 'TechBuild Solutions LLC',
    projectPhoto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[7],
    trimbleConnectProjectId: 'TC-2024-008',
    trimbleConnectProjectName: 'Tech Center North',
    trimbleConnectMode: 'link' as const,
    tags: ['Commercial', 'Technology', 'HVAC', 'Data Center'],
    buildingType: 'commercial',
    projectType: 'HVAC',
    createdAt: new Date('2024-03-01T09:00:00Z'),
    lastModifiedAt: new Date('2024-11-08T14:20:00Z'),
    shippingStreetAddress: '1200 Innovation Boulevard',
    shippingCity: 'San Jose',
    shippingProvinceState: 'CA',
    shippingPostalCode: '95110',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-009',
    name: 'Metro Station #4',
    number: 'MS4-2024-009',
    prefix: 'MS4',
    sequence: '2024',
    suffix: '009',
    description:
      'Metro Station #4 infrastructure project. Underground transit station with complex ventilation, fire suppression, and electrical systems.',
    location: 'Downtown Transit Hub',
    status: ProjectStatus.Planning,
    startDate: new Date('2024-06-01T00:00:00Z'),
    estimatedCompletion: new Date('2026-12-31T00:00:00Z'),
    budget: 8500000,
    spent: 850000,
    completion: 12,
    teamSize: 45,
    projectManager: 'Amanda Brown',
    foreman: 'Robert Taylor',
    superintendent: 'James Anderson',
    generalContractor: 'Metro Transit Construction',
    projectPhoto: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[8],
    trimbleConnectProjectId: 'TC-2024-003',
    trimbleConnectProjectName: 'Metro Transit Hub Expansion',
    trimbleConnectMode: 'link' as const,
    tags: ['Infrastructure', 'Transit', 'Municipal', 'Fire Protection'],
    buildingType: 'infrastructure',
    projectType: 'Fire Protection',
    createdAt: new Date('2024-05-01T08:00:00Z'),
    lastModifiedAt: new Date('2024-11-12T11:00:00Z'),
    shippingStreetAddress: '800 Transit Way',
    shippingCity: 'Denver',
    shippingProvinceState: 'CO',
    shippingPostalCode: '80202',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-010',
    name: 'Residential Tower B',
    number: 'RTB-2024-010',
    prefix: 'RTB',
    sequence: '2024',
    suffix: '010',
    description:
      'Residential Tower B MEP systems. 25-story luxury residential building with modern plumbing, HVAC, and electrical infrastructure.',
    location: 'Waterfront District, Tower B',
    status: ProjectStatus.Active,
    startDate: new Date('2024-01-20T00:00:00Z'),
    estimatedCompletion: new Date('2025-09-30T00:00:00Z'),
    budget: 4200000,
    spent: 2520000,
    completion: 58,
    teamSize: 28,
    projectManager: 'David Wilson',
    foreman: 'Sarah Johnson',
    superintendent: 'Thomas Garcia',
    generalContractor: 'Highrise Residential Corp.',
    projectPhoto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[9],
    trimbleConnectProjectId: 'TC-2024-002',
    trimbleConnectProjectName: 'Harbor View Residential Tower',
    trimbleConnectMode: 'link' as const,
    tags: ['Residential', 'High-Rise', 'Plumbing', 'Luxury'],
    buildingType: 'residential',
    projectType: 'Plumbing',
    createdAt: new Date('2024-01-05T10:30:00Z'),
    lastModifiedAt: new Date('2024-11-11T16:45:00Z'),
    shippingStreetAddress: '2500 Harbor View Lane',
    shippingCity: 'Miami',
    shippingProvinceState: 'FL',
    shippingPostalCode: '33131',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-011',
    name: 'Downtown Plaza',
    number: 'DTP-2024-011',
    prefix: 'DTP',
    sequence: '2024',
    suffix: '011',
    description:
      'Downtown Plaza commercial complex. Mixed-use development with retail, office, and parking facilities requiring comprehensive MEP systems.',
    location: 'Central Business District',
    status: ProjectStatus.OnHold,
    startDate: new Date('2024-04-01T00:00:00Z'),
    estimatedCompletion: new Date('2025-08-31T00:00:00Z'),
    budget: 3100000,
    spent: 930000,
    completion: 28,
    teamSize: 18,
    projectManager: 'Amanda Brown',
    foreman: 'Christopher Lee',
    superintendent: 'James Anderson',
    generalContractor: 'Urban Development Partners',
    projectPhoto: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[10],
    trimbleConnectProjectId: 'TC-2024-011',
    trimbleConnectProjectName: 'Downtown Plaza',
    trimbleConnectMode: 'link' as const,
    tags: ['Commercial', 'Mixed-Use', 'Retail', 'On Hold'],
    buildingType: 'commercial',
    projectType: 'Electrical',
    createdAt: new Date('2024-03-15T11:00:00Z'),
    lastModifiedAt: new Date('2024-08-20T14:00:00Z'),
    shippingStreetAddress: '100 Main Street',
    shippingCity: 'Portland',
    shippingProvinceState: 'OR',
    shippingPostalCode: '97201',
    shippingCountry: 'United States',
  },
  {
    id: 'PROJ-012',
    name: 'University Campus',
    number: 'UC-2024-012',
    prefix: 'UC',
    sequence: '2024',
    suffix: '012',
    description:
      'University Campus expansion project. New academic buildings with specialized lab facilities, lecture halls, and research centers.',
    location: 'University District, West Campus',
    status: ProjectStatus.Active,
    startDate: new Date('2024-02-15T00:00:00Z'),
    estimatedCompletion: new Date('2025-12-15T00:00:00Z'),
    budget: 5500000,
    spent: 2200000,
    completion: 42,
    teamSize: 38,
    projectManager: 'David Wilson',
    foreman: 'Emily Davis',
    superintendent: 'Richard Martinez',
    generalContractor: 'Academic Builders Association',
    projectPhoto: 'https://images.unsplash.com/photo-1503594384566-461fe158e797?w=800&q=80',
    color: PROJECT_COLOR_PALETTE[11],
    trimbleConnectProjectId: 'TC-2024-007',
    trimbleConnectProjectName: 'University Science Building',
    trimbleConnectMode: 'link' as const,
    tags: ['Education', 'Campus', 'Laboratory', 'Research'],
    buildingType: 'infrastructure',
    projectType: 'Mechanical',
    createdAt: new Date('2024-02-01T09:00:00Z'),
    lastModifiedAt: new Date('2024-11-09T13:30:00Z'),
    shippingStreetAddress: '4500 College Avenue',
    shippingCity: 'Phoenix',
    shippingProvinceState: 'AZ',
    shippingPostalCode: '85004',
    shippingCountry: 'United States',
  },
] as unknown as Project[];

// Generate additional test projects for pagination testing (188 more projects = 200 total)
const generateTestProjects = (): ProjectSeed[] => {
  const testProjects: ProjectSeed[] = [];
  const statuses = [ProjectStatus.Active, ProjectStatus.Planning, ProjectStatus.OnHold, ProjectStatus.Completed];
  const projectTypes = ['Mechanical', 'HVAC', 'Plumbing', 'Electrical', 'Fire Protection'];
  const projectNamePrefixes = [
    'North Ridge',
    'Westbrook',
    'Cedar Point',
    'Rivergate',
    'Summit View',
    'Maple Grove',
    'Harborline',
    'Pinecrest',
    'Granite Bay',
    'Oak Valley',
  ];
  const projectNameTypes = [
    'Medical Office Building',
    'Distribution Center',
    'Civic Center Expansion',
    'Mixed-Use Tower',
    'Data Center Upgrade',
    'Transit Maintenance Facility',
    'Science Annex',
    'Manufacturing Plant Retrofit',
    'Airport Support Building',
    'Public Safety Complex',
  ];
  const projectNameQualifiers = [
    'Phase A',
    'Phase B',
    'North Wing',
    'South Wing',
    'East Campus',
    'West Campus',
    'Annex',
    'Operations Block',
  ];
  const cities = [
    'New York',
    'Chicago',
    'Boston',
    'Los Angeles',
    'Seattle',
    'Austin',
    'Denver',
    'Miami',
    'Portland',
    'Phoenix',
  ];
  const states = ['NY', 'IL', 'MA', 'CA', 'WA', 'TX', 'CO', 'FL', 'OR', 'AZ'];
  const cityCodes = ['NYC', 'CHI', 'BOS', 'LAX', 'SEA', 'ATX', 'DEN', 'MIA', 'PDX', 'PHX'];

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

  for (let i = 13; i <= 200; i++) {
    const generatedIndex = i - 13;
    const paddedNum = String(i).padStart(3, '0');
    const statusIndex = i % statuses.length;
    const typeIndex = i % projectTypes.length;
    const cityIndex = i % cities.length;
    const photoIndex = i % projectPhotos.length;
    // Decouple prefix/type indexing so name pairs don't repeat in short ranges.
    const namePrefix = projectNamePrefixes[Math.floor(generatedIndex / projectNameTypes.length) % projectNamePrefixes.length];
    const nameType = projectNameTypes[generatedIndex % projectNameTypes.length];
    const qualifier = projectNameQualifiers[Math.floor(generatedIndex / 3) % projectNameQualifiers.length];
    const projectName = `${namePrefix} ${nameType} - ${qualifier}`;
    const year = i % 2 === 0 ? '2024' : '2025';
    const cityCode = cityCodes[cityIndex];
    const sequenceCode = String(100 + i);

    testProjects.push({
      id: `PROJ-${paddedNum}`,
      name: projectName,
      number: `${cityCode}-${year}-${sequenceCode}`,
      prefix: cityCode,
      sequence: year,
      suffix: sequenceCode,
      description: `${projectName} in ${cities[cityIndex]} with coordinated ${projectTypes[typeIndex]} scope and phased fabrication planning.`,
      location: `${cities[cityIndex]}, District ${i % 10}`,
      status: statuses[statusIndex],
      startDate: new Date(`2024-${String((i % 12) + 1).padStart(2, '0')}-01T00:00:00Z`),
      estimatedCompletion: new Date(`2025-${String((i % 12) + 1).padStart(2, '0')}-15T00:00:00Z`),
      budget: 500000 + i * 10000,
      spent: (500000 + i * 10000) * (0.2 + (i % 8) * 0.1),
      completion: (i * 7) % 100,
      teamSize: 5 + (i % 15),
      projectManager: i % 2 === 0 ? 'Amanda Brown' : 'David Wilson',
      foreman: i % 3 === 0 ? 'John Smith' : 'Michael Chen',
      superintendent: i % 3 === 0 ? 'Thomas Garcia' : i % 3 === 1 ? 'Richard Martinez' : 'James Anderson',
      generalContractor: `Test Contractor ${i % 5}`,
      projectPhoto: projectPhotos[photoIndex],
      color: PROJECT_COLOR_PALETTE[i % PROJECT_COLOR_PALETTE.length],
      tags: [`Project-${i}`, projectTypes[typeIndex]],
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

/**
 * Company-specific variants of PROJ-001 (Downtown Office Complex).
 * Each company gets a separate Trimble Connect project with duplicated models.
 */
const DOWNTOWN_COMPANY_VARIANTS: Array<{ suffix: string; company: string; colorIndex: number }> = [
  { suffix: 'BR', company: 'Braconier', colorIndex: 12 },
  { suffix: 'DV', company: 'DV Brown', colorIndex: 13 },
  { suffix: 'DM', company: 'Dilfo Mechanical', colorIndex: 14 },
  { suffix: 'FF', company: 'F+F Mechanical', colorIndex: 15 },
  { suffix: 'GP', company: 'Gunthorpe Plumbing', colorIndex: 16 },
  { suffix: 'HF', company: 'Harrell Fish', colorIndex: 17 },
  { suffix: 'KC', company: 'K Company', colorIndex: 18 },
  { suffix: 'TR', company: 'TS Raulston', colorIndex: 19 },
  { suffix: 'MW', company: 'MillerWorks', colorIndex: 8 },
  { suffix: 'PK', company: 'Poole & Kent', colorIndex: 10 },
  { suffix: 'TG', company: 'TG Gallagher', colorIndex: 11 },
  { suffix: 'KE', company: 'Kelson', colorIndex: 5 },
];

const downtownBase = MOCK_PROJECTS_SEED.find((p) => p.id === 'PROJ-001')! as ProjectSeed;

const DOWNTOWN_COMPANY_PROJECTS: ProjectSeed[] = DOWNTOWN_COMPANY_VARIANTS.map(({ suffix, company, colorIndex }) => {
  const key = `PROJ-001-${suffix}`;
  return {
    ...downtownBase,
    id: key,
    name: `Downtown Office Complex (${company})`,
    number: `NYC-2024-001-${suffix}`,
    suffix: `001-${suffix}`,
    color: PROJECT_COLOR_PALETTE[colorIndex],
    trimbleConnectProjectId:
      environment.protoTcProjectMap?.[key]?.projectId ?? downtownBase.trimbleConnectProjectId,
    trimbleConnectProjectName: `Downtown Office Complex (${company})`,
  } satisfies ProjectSeed;
});

(MOCK_PROJECTS_SEED as ProjectSeed[]).push(...DOWNTOWN_COMPANY_PROJECTS);

/**
 * Company-specific variants of PROJ-006 (University Science Building).
 * Same contractor list/order as Downtown variants for predictable keys.
 */
const UNIVERSITY_COMPANY_VARIANTS: Array<{ suffix: string; company: string; colorIndex: number }> = [
  { suffix: 'BR', company: 'Braconier', colorIndex: 0 },
  { suffix: 'DV', company: 'DV Brown', colorIndex: 1 },
  { suffix: 'DM', company: 'Dilfo Mechanical', colorIndex: 2 },
  { suffix: 'FF', company: 'F+F Mechanical', colorIndex: 3 },
  { suffix: 'GP', company: 'Gunthorpe Plumbing', colorIndex: 4 },
  { suffix: 'HF', company: 'Harrell Fish', colorIndex: 5 },
  { suffix: 'KC', company: 'K Company', colorIndex: 6 },
  { suffix: 'TR', company: 'TS Raulston', colorIndex: 7 },
  { suffix: 'MW', company: 'MillerWorks', colorIndex: 9 },
  { suffix: 'PK', company: 'Poole & Kent', colorIndex: 10 },
  { suffix: 'TG', company: 'TG Gallagher', colorIndex: 11 },
  { suffix: 'KE', company: 'Kelson', colorIndex: 12 },
];

const universityBase = MOCK_PROJECTS_SEED.find((p) => p.id === 'PROJ-006')! as ProjectSeed;

const UNIVERSITY_COMPANY_PROJECTS: ProjectSeed[] = UNIVERSITY_COMPANY_VARIANTS.map(
  ({ suffix, company, colorIndex }) => {
    const key = `PROJ-006-${suffix}`;
    return {
      ...universityBase,
      id: key,
      name: `University Science Building (${company})`,
      number: `ATX-2023-006-${suffix}`,
      suffix: `006-${suffix}`,
      color: PROJECT_COLOR_PALETTE[colorIndex],
      trimbleConnectProjectId:
        environment.protoTcProjectMap?.[key]?.projectId ?? universityBase.trimbleConnectProjectId,
      trimbleConnectProjectName: `University Science Building (${company})`,
    } satisfies ProjectSeed;
  }
);

(MOCK_PROJECTS_SEED as ProjectSeed[]).push(...UNIVERSITY_COMPANY_PROJECTS);

/** Share-out prototype: only these Corsa projects appear in lists and dashboards */
export const PROTOTYPE_PROJECT_IDS: readonly string[] = [
  'PROJ-001',
  ...DOWNTOWN_COMPANY_VARIANTS.map(({ suffix }) => `PROJ-001-${suffix}`),
  'PROJ-006',
  ...UNIVERSITY_COMPANY_VARIANTS.map(({ suffix }) => `PROJ-006-${suffix}`),
];

export const MOCK_PROJECTS: Project[] = (MOCK_PROJECTS_SEED as ProjectSeed[])
  .filter((p) => PROTOTYPE_PROJECT_IDS.includes(p.id))
  .map((p) => normalizeMockProject(p) as Project);

const EXTRA_MOCK_PROJECT_IDS = [
  'PROJ-002',
  'PROJ-003',
  'PROJ-004',
  'PROJ-005',
  'PROJ-007',
  'PROJ-008',
  'PROJ-009',
  'PROJ-010',
  'PROJ-011',
  'PROJ-012',
];

function mapExtraMockStatus(seed: ProjectSeed): ProjectSeed {
  return seed.status === ProjectStatus.Active ? { ...seed, status: ProjectStatus.Planning } : seed;
}

/**
 * Extra sandbox projects that can be toggled on from Settings.
 * These projects intentionally have no Trimble Connect links and no WP/assembly seeds.
 */
export const EXTRA_MOCK_PROJECTS: Project[] = [
  ...(MOCK_PROJECTS_SEED as ProjectSeed[])
    .filter((project) => EXTRA_MOCK_PROJECT_IDS.includes(project.id))
    .map((project) =>
      normalizeMockProject(
        mapExtraMockStatus({
          ...project,
          trimbleConnectProjectId: undefined,
          trimbleConnectProjectName: undefined,
          trimbleConnectMode: undefined,
        })
      ) as Project
    ),
  ...generateTestProjects()
    .slice(0, 30)
    .map((project) => normalizeMockProject(mapExtraMockStatus(project)) as Project),
];

/**
 * Restrict prototype mock Corsa projects to those whose `trimbleConnect.projectId` is in the
 * Trimble Connect `GET /projects` result for the current user.
 *
 * - **Empty TC list**: The response loaded successfully but the user has zero TC projects — only mocks
 *   without a TC id remain (normally none → empty prototype list).
 * - **Non-empty TC list**: A mock stays only if its TC id matches.
 * - Mocks without `trimbleConnect.projectId` stay visible (edge case).
 *
 * When Trimble fails to load or times out, mock `getProjects()` falls back to
 * `computeVisiblePrototypeCorsaProjectMocks(undefined)`: **non–parenthetical** prototype names only
 * (no `Name (Contractor)` rows), then collapse when applicable.
 */
export function filterMockProjectsByAccessibleTrimbleProjects(
  projects: Project[],
  accessibleTcProjects: readonly { id: string }[]
): Project[] {
  if (accessibleTcProjects.length === 0) {
    return projects.filter((p) => p.trimbleConnect?.projectId == null || p.trimbleConnect.projectId === '');
  }
  const accessibleIds = new Set(accessibleTcProjects.map((p) => p.id));
  return projects.filter((p) => {
    const tcId = p.trimbleConnect?.projectId;
    if (tcId == null || tcId === '') {
      return true;
    }
    return accessibleIds.has(tcId);
  });
}

/**
 * When `protoTcProjectMap` defines only `PROJ-001` and `PROJ-006`, every company variant mock
 * reuses those two Trimble Connect project IDs. Trimble-access filtering alone cannot distinguish
 * Braconier vs Dilfo, etc. — so after TC filtering, keep only canonical base Corsa mocks.
 *
 * When the map lists variant keys (`PROJ-001-BR`, …), skipping collapse preserves per-company rows.
 *
 * `protoTcKeysOverride` supports unit tests without depending on bundled `environment` file-replace.
 */
export function collapseCompanyVariantMocksWhenProtoMapContainsOnlyBasics(
  mocks: Project[],
  protoTcKeysOverride?: readonly string[]
): Project[] {
  const keys =
    protoTcKeysOverride ??
    Object.keys((environment.protoTcProjectMap ?? {}) as Record<string, unknown>);
  const onlyBasicsMapped =
    keys.length > 0 && keys.every((k) => k === 'PROJ-001' || k === 'PROJ-006');
  if (!onlyBasicsMapped) {
    return mocks;
  }
  return mocks.filter((p) => p.id === 'PROJ-001' || p.id === 'PROJ-006');
}

/** Max wait for Trimble Connect user project list before timeout degradation in Corsa prototype mocks. */
export const MOCK_TRIMBLE_GATE_MS = 15_000;

/**
 * Prototype company-specific rows use a trailing qualifier in parentheses, e.g.
 * `Downtown Office Complex (Braconier)`. Base share-out rows do not (e.g. `Downtown Office Complex`).
 * Used when Trimble is unavailable so degradation does not show every contractor duplicate.
 */
function isPrototypeCompanyQualifierParentheticalName(name: string): boolean {
  return /\([^)]*\)\s*$/.test(name.trim());
}

/**
 * Single source of truth for which prototype Corsa `MOCK_PROJECTS` rows should be visible given
 * Trimble Connect `GET /projects` results (same pipeline as Corsa sandbox project search).
 *
 * - `accessibleTcProjects === undefined`: degradation path (TC unavailable) — keep only mocks whose
 *   **name** does not end with a parenthetical qualifier (no `Name (Contractor)` rows), then collapse
 *   when the proto map lists only base keys.
 * - `accessibleTcProjects` as an array: normal path — apply TC id filter, then collapse when applicable.
 */
export function computeVisiblePrototypeCorsaProjectMocks(
  accessibleTcProjects: readonly { id: string }[] | undefined,
  protoTcKeysOverride?: readonly string[]
): Project[] {
  const gated =
    accessibleTcProjects === undefined
      ? MOCK_PROJECTS.filter((p) => !isPrototypeCompanyQualifierParentheticalName(p.name))
      : filterMockProjectsByAccessibleTrimbleProjects(MOCK_PROJECTS, accessibleTcProjects);

  return collapseCompanyVariantMocksWhenProtoMapContainsOnlyBasics(gated, protoTcKeysOverride);
}

/** Corsa prototype project IDs visible for mocks + optional TC override for tests */
export function computeVisiblePrototypeCorsaIdsForMocks(
  accessibleTcProjects: readonly { id: string }[] | undefined,
  protoTcKeysOverride?: readonly string[]
): ReadonlySet<string> {
  return new Set(computeVisiblePrototypeCorsaProjectMocks(accessibleTcProjects, protoTcKeysOverride).map((p) => p.id));
}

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
