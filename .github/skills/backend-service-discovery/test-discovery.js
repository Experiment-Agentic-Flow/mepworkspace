#!/usr/bin/env node

/**
 * Test script for Backend Service Discovery skill
 *
 * Run with: node test-discovery.js
 */

const path = require('path');
const { discoverServices, findServicesForDomain } = require('./service-discovery.js');
const { fetchSwaggerSpec } = require('./swagger-fetcher.js');

async function testDiscovery() {
  console.log('🔍 Backend Service Discovery - Test Suite\n');

  // Get workspace root (3 levels up from this file)
  const workspaceRoot = path.resolve(__dirname, '../../..');
  console.log(`Workspace: ${workspaceRoot}\n`);

  // Test 1: Discover all services
  console.log('📋 Test 1: Discover all dev services (all domains)');
  console.log('─'.repeat(60));
  try {
    const catalog = await discoverServices({
      workspaceRoot,
      environment: 'dev',
      region: 'NA',
    });

    console.log(`✅ Found ${catalog.totalServices} services from ${catalog.scannedFiles} tokens files`);
    console.log(`Environment: ${catalog.environment} (${catalog.region})`);
    console.log(`Timestamp: ${catalog.timestamp}\n`);

    // Show first 10 services
    console.log('Sample Services:');
    catalog.services.slice(0, 10).forEach((svc, idx) => {
      console.log(`  ${idx + 1}. ${svc.name} (${svc.domain})`);
      console.log(`     Token: ${svc.tokenName}`);
      console.log(`     Dev URL: ${svc.devUrl}`);
      if (svc.hasOverride) console.log(`     ⚙️  Has override token`);
      console.log('');
    });

    if (catalog.errors && catalog.errors.length > 0) {
      console.log(`⚠️  Warnings: ${catalog.errors.length} files had parsing errors`);
    }
  } catch (error) {
    console.error('❌ Test 1 failed:', error.message);
  }

  // Test 2: Find services for HCUI domain
  console.log('\n📋 Test 2: Find services for "hcui" domain');
  console.log('─'.repeat(60));
  try {
    const hcuiServices = await findServicesForDomain('hcui', {
      workspaceRoot,
      environment: 'dev',
      region: 'NA',
    });

    if (hcuiServices.length > 0) {
      console.log(`✅ Found ${hcuiServices.length} service(s) for hcui domain:\n`);
      hcuiServices.forEach((svc) => {
        console.log(`  📌 ${svc.name}`);
        console.log(`     Token: ${svc.tokenName}`);
        console.log(`     Path: ${svc.servicePath || 'N/A'}`);
        console.log(`     Dev: ${svc.devUrl}`);
        if (svc.stgUrl) console.log(`     Stg: ${svc.stgUrl}`);
        if (svc.prodUrl) console.log(`     Prod: ${svc.prodUrl}`);
        console.log('');
      });
    } else {
      console.log('⚠️  No services found for hcui domain');
    }
  } catch (error) {
    console.error('❌ Test 2 failed:', error.message);
  }

  // Test 3: Try to fetch Swagger spec (this may fail if service is not accessible)
  console.log('\n📋 Test 3: Fetch Swagger specification (example)');
  console.log('─'.repeat(60));
  console.log('Note: This test requires network access to dev services');

  const testUrl = 'https://dev-services.trimbleplatform.ninja/estimatedata';
  console.log(`Testing URL: ${testUrl}`);

  try {
    const result = await fetchSwaggerSpec(testUrl, { timeout: 10000 });

    if (result.success) {
      console.log('✅ Swagger spec retrieved successfully');
      console.log(`  Service: ${result.info.title || 'Unknown'}`);
      console.log(`  Version: ${result.version}`);
      console.log(`  Endpoints: ${result.endpoints.length}`);
      console.log(`  Schemas: ${Object.keys(result.schemas).length}`);
      console.log(`  Swagger Path: ${result.swaggerPath}`);
    } else {
      console.log('⚠️  Swagger spec not found');
      console.log(`  Error: ${result.error}`);
      console.log(`  Tried ${result.triedPatterns.length} patterns`);
    }
  } catch (error) {
    console.log('⚠️  Swagger fetch failed (expected if not on VPN/network):');
    console.log(`  ${error.message}`);
  }

  console.log('\n' + '═'.repeat(60));
  console.log('✅ Test suite completed');
  console.log('═'.repeat(60));
}

// Run tests
testDiscovery().catch((error) => {
  console.error('\n💥 Fatal error:', error);
  process.exit(1);
});
