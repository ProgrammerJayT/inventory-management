import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding Inventory Management System database...\n');

  // ---- Lookup Tables ----
  const userRoles = ['ADMIN', 'MANAGER', 'WAREHOUSE_STAFF'];
  for (const id of userRoles) {
    await prisma.userRole.upsert({ where: { id }, update: {}, create: { id, description: id.replace(/_/g, ' ') } });
  }

  const materialTypes = ['RAW_MATERIAL', 'PACKAGING', 'CONSUMABLE'];
  for (const id of materialTypes) {
    await prisma.materialType.upsert({ where: { id }, update: {}, create: { id, description: id.replace(/_/g, ' ') } });
  }

  const units = ['KG', 'GRAMS', 'LITRES', 'ML', 'PIECES', 'BAGS', 'BOXES', 'PALLETS'];
  for (const id of units) {
    await prisma.unitOfMeasure.upsert({ where: { id }, update: {}, create: { id, description: id } });
  }

  const issueStatuses = ['ISSUED', 'RECONCILED', 'RETURNED'];
  for (const id of issueStatuses) {
    await prisma.issueStatus.upsert({ where: { id }, update: {}, create: { id, description: id } });
  }

  const adjustmentReasons = ['STOCK_TAKE', 'DAMAGE', 'EXPIRY', 'CORRECTION', 'OTHER'];
  for (const id of adjustmentReasons) {
    await prisma.adjustmentReason.upsert({ where: { id }, update: {}, create: { id, description: id.replace(/_/g, ' ') } });
  }

  const stockTakeStatuses = ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
  for (const id of stockTakeStatuses) {
    await prisma.stockTakeStatus.upsert({ where: { id }, update: {}, create: { id, description: id.replace(/_/g, ' ') } });
  }

  const movementTypes = ['RECEIVED', 'ISSUED', 'ADJUSTED', 'RETURNED', 'TRANSFERRED'];
  for (const id of movementTypes) {
    await prisma.movementType.upsert({ where: { id }, update: {}, create: { id, description: id } });
  }
  console.log('✅ Lookup tables seeded');

  // ---- Admin User ----
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@inventory.local' },
    update: {},
    create: {
      email: 'admin@inventory.local',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      roleId: 'ADMIN',
    },
  });
  console.log(`✅ Admin user: ${admin.email}`);

  // ---- Manager User ----
  const mgrPassword = await bcrypt.hash('manager123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@inventory.local' },
    update: {},
    create: {
      email: 'manager@inventory.local',
      password: mgrPassword,
      firstName: 'Farm',
      lastName: 'Manager',
      roleId: 'MANAGER',
    },
  });
  console.log(`✅ Manager user: ${manager.email}`);

  // ---- Warehouse Staff User ----
  const staffPassword = await bcrypt.hash('staff123', 10);
  const staff = await prisma.user.upsert({
    where: { email: 'staff@inventory.local' },
    update: {},
    create: {
      email: 'staff@inventory.local',
      password: staffPassword,
      firstName: 'Warehouse',
      lastName: 'Staff',
      roleId: 'WAREHOUSE_STAFF',
    },
  });
  console.log(`✅ Staff user: ${staff.email}`);

  // ---- Suppliers ----
  const supplier1 = await prisma.supplier.upsert({
    where: { id: 'seed-supplier-1' },
    update: {},
    create: {
      id: 'seed-supplier-1',
      name: 'AgriGrow Supplies',
      contactName: 'John van der Merwe',
      email: 'john@agrigrow.co.za',
      phone: '+27 11 234 5678',
      address: '123 Farm Road, Johannesburg, 2001',
    },
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { id: 'seed-supplier-2' },
    update: {},
    create: {
      id: 'seed-supplier-2',
      name: 'FarmChem SA',
      contactName: 'Sarah Nkosi',
      email: 'sarah@farmchem.co.za',
      phone: '+27 12 345 6789',
      address: '456 Industrial Ave, Pretoria, 0001',
    },
  });

  const supplier3 = await prisma.supplier.upsert({
    where: { id: 'seed-supplier-3' },
    update: {},
    create: {
      id: 'seed-supplier-3',
      name: 'Harvest Packaging Co',
      contactName: 'David Botha',
      email: 'david@harvestpack.co.za',
      phone: '+27 21 456 7890',
      address: '789 Cape Road, Cape Town, 8001',
    },
  });
  console.log(`✅ Suppliers: ${supplier1.name}, ${supplier2.name}, ${supplier3.name}`);

  // ---- Raw Materials ----
  const materials = await Promise.all([
    prisma.rawMaterial.upsert({
      where: { sku: 'RM-FERT-001' },
      update: {},
      create: {
        sku: 'RM-FERT-001',
        name: 'NPK Fertilizer 2:3:4',
        description: 'General purpose NPK fertilizer blend',
        typeId: 'RAW_MATERIAL',
        unitId: 'KG',
        minStock: 500,
        supplierId: supplier1.id,
      },
    }),
    prisma.rawMaterial.upsert({
      where: { sku: 'RM-SEED-001' },
      update: {},
      create: {
        sku: 'RM-SEED-001',
        name: 'Maize Seed (Yellow)',
        description: 'High-yield yellow maize seed variety',
        typeId: 'RAW_MATERIAL',
        unitId: 'KG',
        minStock: 200,
        supplierId: supplier1.id,
      },
    }),
    prisma.rawMaterial.upsert({
      where: { sku: 'RM-PEST-001' },
      update: {},
      create: {
        sku: 'RM-PEST-001',
        name: 'Glyphosate Herbicide',
        description: 'Broad-spectrum systemic herbicide',
        typeId: 'CONSUMABLE',
        unitId: 'LITRES',
        minStock: 50,
        supplierId: supplier2.id,
      },
    }),
    prisma.rawMaterial.upsert({
      where: { sku: 'PK-BAG-001' },
      update: {},
      create: {
        sku: 'PK-BAG-001',
        name: 'Grain Bags (50kg)',
        description: 'Polypropylene woven grain bags',
        typeId: 'PACKAGING',
        unitId: 'PIECES',
        minStock: 1000,
        supplierId: supplier3.id,
      },
    }),
    prisma.rawMaterial.upsert({
      where: { sku: 'RM-FERT-002' },
      update: {},
      create: {
        sku: 'RM-FERT-002',
        name: 'Limestone (Agricultural)',
        description: 'Ground limestone for soil pH correction',
        typeId: 'RAW_MATERIAL',
        unitId: 'KG',
        minStock: 1000,
        supplierId: supplier1.id,
      },
    }),
  ]);
  console.log(`✅ Raw materials: ${materials.length} created`);

  // ---- Storage Locations ----
  const locations = await Promise.all([
    prisma.storageLocation.upsert({
      where: { id: 'seed-loc-1' },
      update: {},
      create: { id: 'seed-loc-1', name: 'Main Warehouse', description: 'Primary storage facility' },
    }),
    prisma.storageLocation.upsert({
      where: { id: 'seed-loc-2' },
      update: {},
      create: { id: 'seed-loc-2', name: 'Chemical Store', description: 'Temperature-controlled chemical storage' },
    }),
    prisma.storageLocation.upsert({
      where: { id: 'seed-loc-3' },
      update: {},
      create: { id: 'seed-loc-3', name: 'Seed Silo A', description: 'Grain and seed bulk storage' },
    }),
    prisma.storageLocation.upsert({
      where: { id: 'seed-loc-4' },
      update: {},
      create: { id: 'seed-loc-4', name: 'Packaging Bay', description: 'Packaging materials storage area' },
    }),
  ]);
  console.log(`✅ Storage locations: ${locations.length} created`);

  // ---- Production Areas ----
  const areas = await Promise.all([
    prisma.productionArea.upsert({
      where: { id: 'seed-area-1' },
      update: {},
      create: { id: 'seed-area-1', name: 'Field Block A', description: 'Northern maize fields (120 ha)' },
    }),
    prisma.productionArea.upsert({
      where: { id: 'seed-area-2' },
      update: {},
      create: { id: 'seed-area-2', name: 'Field Block B', description: 'Southern soybean fields (80 ha)' },
    }),
    prisma.productionArea.upsert({
      where: { id: 'seed-area-3' },
      update: {},
      create: { id: 'seed-area-3', name: 'Processing Plant', description: 'Grain processing and packaging facility' },
    }),
  ]);
  console.log(`✅ Production areas: ${areas.length} created`);

  // ---- Stock Items ----
  const now = new Date();
  const sixMonths = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

  await prisma.stockItem.createMany({
    skipDuplicates: true,
    data: [
      {
        quantity: 750,
        batchNumber: 'BATCH-FERT-2026-001',
        expiryDate: sixMonths,
        rawMaterialId: materials[0].id,
        storageLocationId: locations[0].id,
      },
      {
        quantity: 300,
        batchNumber: 'BATCH-SEED-2026-001',
        expiryDate: sixMonths,
        rawMaterialId: materials[1].id,
        storageLocationId: locations[2].id,
      },
      {
        quantity: 25,
        batchNumber: 'BATCH-PEST-2026-001',
        expiryDate: sixMonths,
        rawMaterialId: materials[2].id,
        storageLocationId: locations[1].id,
      },
      {
        quantity: 2000,
        batchNumber: 'BATCH-BAG-2026-001',
        rawMaterialId: materials[3].id,
        storageLocationId: locations[3].id,
      },
      {
        quantity: 400,
        batchNumber: 'BATCH-LIME-2026-001',
        rawMaterialId: materials[4].id,
        storageLocationId: locations[0].id,
      },
    ],
  });
  console.log(`✅ Stock items seeded`);

  // ---- Stock Movements ----
  await prisma.stockMovement.createMany({
    data: [
      { movementTypeId: 'RECEIVED', quantity: 750, notes: 'Initial stock: NPK Fertilizer' },
      { movementTypeId: 'RECEIVED', quantity: 300, notes: 'Initial stock: Maize Seed' },
      { movementTypeId: 'RECEIVED', quantity: 25, notes: 'Initial stock: Glyphosate' },
      { movementTypeId: 'RECEIVED', quantity: 2000, notes: 'Initial stock: Grain Bags' },
      { movementTypeId: 'RECEIVED', quantity: 400, notes: 'Initial stock: Limestone' },
    ],
  });
  console.log(`✅ Stock movements seeded`);

  console.log('\n🎉 Seed complete!\n');
  console.log('Login credentials:');
  console.log('  Admin:   admin@inventory.local   / admin123');
  console.log('  Manager: manager@inventory.local / manager123');
  console.log('  Staff:   staff@inventory.local   / staff123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
