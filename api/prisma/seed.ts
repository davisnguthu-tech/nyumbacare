import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import * as bcrypt from "bcryptjs";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing from the environment.");
}

const adapter = new PrismaPg({
  connectionString: databaseUrl,
});

const prisma = new PrismaClient({ adapter });

const ESTATE_NAME = "Mwangaza Court";
const DEMO_PASSWORD = "NyumbaCareDemo@2026!";

type IdRecord = { id: number };

async function main() {
  console.log("Starting NyumbaCare database seeding...");

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Create or reuse the estate
  let estate = await prisma.estate.findFirst({
    where: { name: ESTATE_NAME },
  });

  if (!estate) {
    estate = await prisma.estate.create({
      data: {
        name: ESTATE_NAME,
        location: "Embakasi, Nairobi, Kenya",
        description:
          "A fictional affordable residential estate in Embakasi, Nairobi, used for the NyumbaCare demonstration project.",
      },
    });
  } else {
    estate = await prisma.estate.update({
      where: { id: estate.id },
      data: {
        location: "Embakasi, Nairobi, Kenya",
        description:
          "A fictional affordable residential estate in Embakasi, Nairobi, used for the NyumbaCare demonstration project.",
      },
    });
  }

  console.log("Estate ready:", estate.name);

  // 2. Create or reuse buildings
  const buildingData = [
    { name: "Block A - Kifaru", code: "MWC-A", floors: 4 },
    { name: "Block B - Twiga", code: "MWC-B", floors: 4 },
    { name: "Block C - Simba", code: "MWC-C", floors: 4 },
  ];

  const buildings: Record<string, IdRecord> = {};

  for (const item of buildingData) {
    const building = await prisma.building.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        floors: item.floors,
        estateId: estate.id,
      },
      create: {
        ...item,
        estateId: estate.id,
      },
    });

    buildings[item.code] = building;
  }

  console.log("Three buildings ready.");

  // 3. Create or reuse residential units
  const unitData = [
    { code: "MWC-A", unitNumber: "A-001", floorNumber: 1, unitType: "BEDSITTER" },
    { code: "MWC-A", unitNumber: "A-002", floorNumber: 1, unitType: "ONE_BEDROOM" },
    { code: "MWC-A", unitNumber: "A-003", floorNumber: 2, unitType: "TWO_BEDROOM" },
    { code: "MWC-A", unitNumber: "A-004", floorNumber: 2, unitType: "THREE_BEDROOM" },

    { code: "MWC-B", unitNumber: "B-001", floorNumber: 1, unitType: "BEDSITTER" },
    { code: "MWC-B", unitNumber: "B-002", floorNumber: 1, unitType: "ONE_BEDROOM" },
    { code: "MWC-B", unitNumber: "B-003", floorNumber: 2, unitType: "TWO_BEDROOM" },
    { code: "MWC-B", unitNumber: "B-004", floorNumber: 2, unitType: "THREE_BEDROOM" },

    { code: "MWC-C", unitNumber: "C-001", floorNumber: 1, unitType: "BEDSITTER" },
    { code: "MWC-C", unitNumber: "C-002", floorNumber: 1, unitType: "ONE_BEDROOM" },
    { code: "MWC-C", unitNumber: "C-003", floorNumber: 2, unitType: "TWO_BEDROOM" },
    { code: "MWC-C", unitNumber: "C-004", floorNumber: 2, unitType: "THREE_BEDROOM" },
  ] as const;

  const units: Record<string, IdRecord> = {};

  for (const item of unitData) {
    const building = buildings[item.code];

    const unit = await prisma.unit.upsert({
      where: {
        buildingId_unitNumber: {
          buildingId: building.id,
          unitNumber: item.unitNumber,
        },
      },
      update: {
        floorNumber: item.floorNumber,
        unitType: item.unitType,
        monthlyServiceCharge: 2500,
      },
      create: {
        unitNumber: item.unitNumber,
        floorNumber: item.floorNumber,
        unitType: item.unitType,
        monthlyServiceCharge: 2500,
        buildingId: building.id,
      },
    });

    units[item.unitNumber] = unit;
  }

  console.log("Twelve residential units ready.");

  // 4. Create or reuse estate staff accounts
  const staffData = [
    {
      email: "manager@mwangazacourt.test",
      role: "ESTATE_MANAGER",
    },
    {
      email: "technician@mwangazacourt.test",
      role: "TECHNICIAN",
    },
  ] as const;

  const staff: Record<string, IdRecord> = {};

  for (const item of staffData) {
    const user = await prisma.user.upsert({
      where: { email: item.email },
      update: {
        passwordHash,
        role: item.role,
      },
      create: {
        email: item.email,
        passwordHash,
        role: item.role,
      },
    });

    staff[item.role] = user;
  }

  console.log("Estate staff accounts ready.");

  // 5. Create or reuse residents and their accounts
  const residentData = [
    {
      email: "wanjiku.kamau@mwangazacourt.test",
      fullName: "Mary Wanjiku Kamau",
      phone: "+254700000101",
    },
    {
      email: "peter.kamau@mwangazacourt.test",
      fullName: "Peter Kamau",
      phone: "+254700000102",
    },
    {
      email: "otieno.odhiambo@mwangazacourt.test",
      fullName: "Brian Otieno Odhiambo",
      phone: "+254700000103",
    },
    {
      email: "grace.achieng@mwangazacourt.test",
      fullName: "Grace Achieng",
      phone: "+254700000104",
    },
    {
      email: "james.mwangi@mwangazacourt.test",
      fullName: "James Mwangi",
      phone: "+254700000105",
    },
    {
      email: "faith.njeri@mwangazacourt.test",
      fullName: "Faith Njeri",
      phone: "+254700000106",
    },
    {
      email: "samuel.kiptoo@mwangazacourt.test",
      fullName: "Samuel Kiptoo",
      phone: "+254700000107",
    },
    {
      email: "lilian.atieno@mwangazacourt.test",
      fullName: "Lilian Atieno",
      phone: "+254700000108",
    },
  ];

  const residents: Record<string, IdRecord> = {};

  for (const item of residentData) {
    const user = await prisma.user.upsert({
      where: { email: item.email },
      update: {
        passwordHash,
        role: "RESIDENT",
      },
      create: {
        email: item.email,
        passwordHash,
        role: "RESIDENT",
      },
    });

    const resident = await prisma.resident.upsert({
      where: { userId: user.id },
      update: {
        fullName: item.fullName,
        phone: item.phone,
      },
      create: {
        fullName: item.fullName,
        phone: item.phone,
        userId: user.id,
      },
    });

    residents[item.email] = resident;
  }

  console.log("Eight resident accounts ready.");

  // 6. Create ownership and occupancy records
  const occupancyData = [
    {
      email: "wanjiku.kamau@mwangazacourt.test",
      unitNumber: "A-001",
      ownership: true,
      occupancyType: "OWNER_OCCUPIER",
      monthlyRent: null,
    },
    {
      email: "otieno.odhiambo@mwangazacourt.test",
      unitNumber: "A-002",
      ownership: false,
      occupancyType: "TENANT",
      monthlyRent: 14500,
    },
    {
      email: "grace.achieng@mwangazacourt.test",
      unitNumber: "A-003",
      ownership: false,
      occupancyType: "TENANT",
      monthlyRent: 22000,
    },
    {
      email: "james.mwangi@mwangazacourt.test",
      unitNumber: "B-001",
      ownership: true,
      occupancyType: "OWNER_OCCUPIER",
      monthlyRent: null,
    },
    {
      email: "faith.njeri@mwangazacourt.test",
      unitNumber: "B-002",
      ownership: false,
      occupancyType: "TENANT",
      monthlyRent: 14500,
    },
    {
      email: "samuel.kiptoo@mwangazacourt.test",
      unitNumber: "C-001",
      ownership: true,
      occupancyType: "OWNER_OCCUPIER",
      monthlyRent: null,
    },
    {
      email: "lilian.atieno@mwangazacourt.test",
      unitNumber: "C-002",
      ownership: false,
      occupancyType: "TENANT",
      monthlyRent: 14500,
    },
  ] as const;

  for (const item of occupancyData) {
    const resident = residents[item.email];
    const unit = units[item.unitNumber];

    if (item.ownership) {
      const existingOwnership = await prisma.unitOwnership.findFirst({
        where: {
          residentId: resident.id,
          unitId: unit.id,
          endDate: null,
        },
      });

      if (!existingOwnership) {
        await prisma.unitOwnership.create({
          data: {
            residentId: resident.id,
            unitId: unit.id,
            startDate: new Date("2026-01-01"),
          },
        });
      }
    }

    const existingAssignment = await prisma.unitAssignment.findFirst({
      where: {
        residentId: resident.id,
        unitId: unit.id,
        endDate: null,
      },
    });

    if (!existingAssignment) {
      await prisma.unitAssignment.create({
        data: {
          residentId: resident.id,
          unitId: unit.id,
          occupancyType: item.occupancyType,
          monthlyRent: item.monthlyRent,
          startDate: new Date("2026-01-01"),
        },
      });
    }

    await prisma.unit.update({
      where: { id: unit.id },
      data: { status: "OCCUPIED" },
    });
  }

  // Peter Kamau owns A-002 while Brian Otieno occupies it as a tenant.
  const peterKamau = residents["peter.kamau@mwangazacourt.test"];
  const rentedUnit = units["A-002"];

  const existingRentalOwnership = await prisma.unitOwnership.findFirst({
    where: {
      residentId: peterKamau.id,
      unitId: rentedUnit.id,
      endDate: null,
    },
  });

  if (!existingRentalOwnership) {
    await prisma.unitOwnership.create({
      data: {
        residentId: peterKamau.id,
        unitId: rentedUnit.id,
        startDate: new Date("2026-01-01"),
      },
    });
  }

  console.log("Ownership and occupancy records ready.");

  // 7. Create or reuse shared facilities
  const facilityData = [
    {
      name: "Communal Hall",
      description:
        "A shared hall for resident meetings, celebrations and community events. Bookings require estate manager approval.",
      requiresBooking: true,
    },
    {
      name: "Swimming Pool",
      description: "A shared swimming pool for estate residents.",
      requiresBooking: false,
    },
    {
      name: "Residents' Gym",
      description: "A shared fitness facility for estate residents.",
      requiresBooking: false,
    },
    {
      name: "Children's Playground",
      description: "An outdoor play area for children living in the estate.",
      requiresBooking: false,
    },
  ];

  for (const item of facilityData) {
    const existingFacility = await prisma.facility.findFirst({
      where: {
        estateId: estate.id,
        name: item.name,
      },
    });

    if (existingFacility) {
      await prisma.facility.update({
        where: { id: existingFacility.id },
        data: item,
      });
    } else {
      await prisma.facility.create({
        data: {
          ...item,
          estateId: estate.id,
        },
      });
    }
  }

  console.log("Four shared facilities ready.");

  // 8. Create or reuse estate announcements
  const announcements = [
    {
      title: "Welcome to Mwangaza Court",
      content:
        "Welcome to Mwangaza Court. Residents can use NyumbaCare to submit maintenance requests, access estate announcements and manage communal hall bookings.",
    },
    {
      title: "Waste Collection and Cleanliness",
      content:
        "Residents are requested to dispose of household waste at the designated collection points and help keep shared areas clean.",
    },
  ];

  for (const item of announcements) {
    const existingAnnouncement = await prisma.announcement.findFirst({
      where: {
        estateId: estate.id,
        title: item.title,
      },
    });

    if (existingAnnouncement) {
      await prisma.announcement.update({
        where: { id: existingAnnouncement.id },
        data: {
          ...item,
          published: true,
        },
      });
    } else {
      await prisma.announcement.create({
        data: {
          ...item,
          published: true,
          estateId: estate.id,
          createdById: staff.ESTATE_MANAGER.id,
        },
      });
    }
  }

  console.log("Estate announcements ready.");

  console.log("-----------------------------------");
  console.log("NyumbaCare seeding completed!");
  console.log("Estate: Mwangaza Court, Embakasi, Nairobi");
  console.log("Buildings: 3");
  console.log("Residential units: 12");
  console.log("Resident accounts: 8");
  console.log("Staff accounts: 2");
  console.log("Shared facilities: 4");
  console.log("-----------------------------------");
  console.log("Demo password for all sample accounts:");
  console.log(DEMO_PASSWORD);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });