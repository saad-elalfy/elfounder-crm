import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { configDotenv } from "dotenv";

configDotenv();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.invoice.deleteMany();
  await prisma.task.deleteMany();
  await prisma.client.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.lead.deleteMany();

  // Seed 13 leads
  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        name: "Ahmed Hassan",
        phone: "01001234567",
        email: "ahmed.hassan@gmail.com",
        service_interest: "Web Development",
        source: "Instagram",
        status: "NEW",
        follow_up_date: new Date("2026-03-05"),
        notes: "Interested in e-commerce site",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Sara Mohamed",
        phone: "01112345678",
        email: "sara.m@hotmail.com",
        service_interest: "Social Media Management",
        source: "Referral",
        status: "CONTACTED",
        follow_up_date: new Date("2026-03-10"),
      },
    }),
    prisma.lead.create({
      data: {
        name: "Karim Adel",
        phone: "01223456789",
        service_interest: "SEO",
        source: "Facebook",
        status: "QUALIFIED",
        notes: "SME, monthly retainer interest",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Nour Ibrahim",
        phone: "01334567890",
        email: "nour.ibrahim@yahoo.com",
        service_interest: "Brand Identity",
        source: "LinkedIn",
        status: "PROPOSAL_SENT",
        follow_up_date: new Date("2026-03-15"),
      },
    }),
    prisma.lead.create({
      data: {
        name: "Omar Sayed",
        phone: "01445678901",
        service_interest: "Video Production",
        source: "Instagram",
        status: "WON",
        notes: "Converted - 3-month package",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Dina Khaled",
        phone: "01556789012",
        email: "dina.k@gmail.com",
        service_interest: "Web Development",
        source: "Google",
        status: "LOST",
        notes: "Budget too low",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Mostafa Ali",
        phone: "01667890123",
        service_interest: "Content Creation",
        source: "WhatsApp",
        status: "NEW",
        follow_up_date: new Date("2026-03-07"),
      },
    }),
    prisma.lead.create({
      data: {
        name: "Rania Mahmoud",
        phone: "01778901234",
        email: "rania.mahmoud@outlook.com",
        service_interest: "Social Media Management",
        source: "Referral",
        status: "CONTACTED",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Tarek Fouad",
        phone: "01889012345",
        service_interest: "Email Marketing",
        source: "Facebook",
        status: "ON_HOLD",
        notes: "Waiting for budget approval",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Amira Youssef",
        phone: "01990123456",
        email: "amira.y@gmail.com",
        service_interest: "SEO + Content",
        source: "Instagram",
        status: "QUALIFIED",
        follow_up_date: new Date("2026-03-12"),
      },
    }),
    prisma.lead.create({
      data: {
        name: "Hany Ramzy",
        phone: "01501234567",
        service_interest: "Web Development",
        source: "LinkedIn",
        status: "NEW",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Mona Gamal",
        phone: "01202345678",
        email: "mona.gamal@gmail.com",
        service_interest: "Brand Identity",
        source: "Referral",
        status: "CONTACTED",
        notes: "Startup, needs full package",
      },
    }),
    prisma.lead.create({
      data: {
        name: "Youssef Nabil",
        phone: "01303456789",
        service_interest: "Social Media Management",
        source: "WhatsApp",
        status: "PROPOSAL_SENT",
        follow_up_date: new Date("2026-03-20"),
      },
    }),
  ]);

  console.log(`Created ${leads.length} leads`);

  // Seed 3 deals
  const deals = await Promise.all([
    prisma.deal.create({
      data: {
        client_name: "Techno Egypt LLC",
        service_type: "Web Development + SEO",
        stage: "PROPOSAL_SENT",
        deal_value: 45000,
        probability: 0.6,
        expected_close: new Date("2026-04-01"),
        notes: "Full website rebuild + 6 months SEO",
      },
    }),
    prisma.deal.create({
      data: {
        client_name: "Fashion Hub Cairo",
        service_type: "Social Media Management",
        stage: "NEGOTIATION",
        deal_value: 18000,
        probability: 0.7,
        expected_close: new Date("2026-03-20"),
        notes: "3-month trial requested",
      },
    }),
    prisma.deal.create({
      data: {
        client_name: "Green Organics",
        service_type: "Brand Identity",
        stage: "QUALIFIED",
        deal_value: 12000,
        probability: 0.4,
        expected_close: new Date("2026-04-15"),
      },
    }),
  ]);

  console.log(`Created ${deals.length} deals`);

  // Seed 2 clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        name: "Spark Digital Agency",
        service_type: "Social Media Management",
        contract_value: 36000,
        start_date: new Date("2025-12-01"),
        status: "ACTIVE",
        notes: "Monthly retainer, 12-month contract",
      },
    }),
    prisma.client.create({
      data: {
        name: "MedCare Clinics",
        service_type: "Web Development + Content",
        contract_value: 55000,
        start_date: new Date("2025-11-15"),
        status: "ACTIVE",
        notes: "Project-based, currently in QA phase",
      },
    }),
  ]);

  console.log(`Created ${clients.length} clients`);

  // Seed 3 tasks
  await Promise.all([
    prisma.task.create({
      data: {
        title: "Follow up with Ahmed Hassan on proposal",
        related_type: "LEAD",
        due_date: new Date("2026-03-05"),
        status: "TODO",
        priority: "HIGH",
      },
    }),
    prisma.task.create({
      data: {
        title: "Send revised proposal to Fashion Hub Cairo",
        related_type: "DEAL",
        due_date: new Date("2026-03-18"),
        status: "DOING",
        priority: "URGENT",
        notes: "Include revised pricing sheet",
      },
    }),
    prisma.task.create({
      data: {
        title: "Monthly performance report - Spark Digital",
        related_type: "CLIENT",
        due_date: new Date("2026-03-31"),
        status: "TODO",
        priority: "MEDIUM",
      },
    }),
  ]);

  console.log("Created 3 tasks");

  // Seed 2 invoices
  await Promise.all([
    prisma.invoice.create({
      data: {
        client_id: clients[0].id,
        client_name: "Spark Digital Agency",
        total_amount: 9000,
        paid_amount: 9000,
        remaining: 0,
        due_date: new Date("2026-02-28"),
        payment_method: "BANK_TRANSFER",
        notes: "Q1 retainer - Feb instalment",
      },
    }),
    prisma.invoice.create({
      data: {
        client_id: clients[1].id,
        client_name: "MedCare Clinics",
        total_amount: 27500,
        paid_amount: 15000,
        remaining: 12500,
        due_date: new Date("2026-03-10"),
        payment_method: "INSTAPAY",
        notes: "Second milestone payment",
      },
    }),
  ]);

  console.log("Created 2 invoices");
  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
