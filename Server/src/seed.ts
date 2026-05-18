import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User';
import { Lead } from './models/Lead';

dotenv.config();

const seedData = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_leads';
    console.log('[Seeder] Connecting to database...');
    await mongoose.connect(mongoURI);
    console.log('[Seeder] Connected!');

    // 1. Clear existing collections
    console.log('[Seeder] Purging collections...');
    await User.deleteMany({});
    await Lead.deleteMany({});
    console.log('[Seeder] Collections cleared.');

    // 2. Create Users
    console.log('[Seeder] Seeding users...');
    const adminUser = await User.create({
      name: 'Jane Doe (Admin)',
      email: 'admin@smartleads.com',
      password: 'password123',
      role: 'Admin',
    });

    const salesUser = await User.create({
      name: 'John Smith (Sales)',
      email: 'sales@smartleads.com',
      password: 'password123',
      role: 'Sales',
    });

    console.log(`[Seeder] Seeded users: 
      Admin: ${adminUser.email} (password: password123)
      Sales: ${salesUser.email} (password: password123)`);

    // 3. Create Leads
    console.log('[Seeder] Seeding leads...');
    const leads = [
      {
        name: 'Alexander Pierce',
        email: 'alex.pierce@example.com',
        status: 'New',
        source: 'Website',
        notes: 'Interested in enterprise subscription plans.',
        assignedTo: adminUser._id,
      },
      {
        name: 'Sarah Connor',
        email: 'sconnor@skynet.com',
        status: 'Contacted',
        source: 'Referral',
        notes: 'Requires customized dashboard widgets. Emailed pricing sheet.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Bruce Wayne',
        email: 'bruce@waynecorp.com',
        status: 'Qualified',
        source: 'Instagram',
        notes: 'High intent customer. Schedule product demo.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Clark Kent',
        email: 'ckent@dailyplanet.com',
        status: 'Lost',
        source: 'Website',
        notes: 'Budget constraints. Decided to build internally.',
        assignedTo: null,
      },
      {
        name: 'Diana Prince',
        email: 'diana@themyscira.gov',
        status: 'Qualified',
        source: 'Website',
        notes: 'Requested security compliance review documents.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Peter Parker',
        email: 'pparker@dailybugle.com',
        status: 'New',
        source: 'Instagram',
        notes: 'Freelancer looking for lead generation metrics.',
        assignedTo: adminUser._id,
      },
      {
        name: 'Tony Stark',
        email: 'tony@starkindustries.com',
        status: 'Contacted',
        source: 'Referral',
        notes: 'Wants integration with internal smart systems.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Natasha Romanoff',
        email: 'natasha@shield.gov',
        status: 'Qualified',
        source: 'Website',
        notes: 'Ready to sign contract for 50 licenses.',
        assignedTo: adminUser._id,
      },
      {
        name: 'Barry Allen',
        email: 'ballen@ccpd.gov',
        status: 'New',
        source: 'Referral',
        notes: 'Very fast response requested.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Wanda Maximoff',
        email: 'wanda@westview.org',
        status: 'Lost',
        source: 'Instagram',
        notes: 'No response after 3 follow-ups.',
        assignedTo: null,
      },
      {
        name: 'Arthur Curry',
        email: 'arthur@atlantis.org',
        status: 'Contacted',
        source: 'Website',
        notes: 'Inquired about oceanography lead statistics.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Steve Rogers',
        email: 'srogers@brooklyn.1918',
        status: 'New',
        source: 'Referral',
        notes: 'Prefers analog communication or offline setup guides.',
        assignedTo: null,
      },
      {
        name: 'Selina Kyle',
        email: 'selina@catburglar.net',
        status: 'Qualified',
        source: 'Instagram',
        notes: 'Extremely interested in social media CRM tracking features.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Hal Jordan',
        email: 'hjordan@ferriaircraft.com',
        status: 'New',
        source: 'Website',
        notes: 'Evaluating for aviation flight lead management.',
        assignedTo: adminUser._id,
      },
      {
        name: 'Victor Stone',
        email: 'vic@star-labs.org',
        status: 'Contacted',
        source: 'Referral',
        notes: 'Technical lead evaluating API endpoints and schema limits.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Carol Danvers',
        email: 'carol@starforce.mil',
        status: 'Qualified',
        source: 'Website',
        notes: 'Wants global data compliance guarantees.',
        assignedTo: salesUser._id,
      },
      {
        name: 'Bruce Banner',
        email: 'bbanner@culver.edu',
        status: 'Lost',
        source: 'Website',
        notes: 'Lead became agitated when requested phone number. De-escalated.',
        assignedTo: null,
      },
      {
        name: 'Logan Howlett',
        email: 'logan@x-mansion.edu',
        status: 'New',
        source: 'Referral',
        notes: 'Rough around the edges. Follow up by email only.',
        assignedTo: salesUser._id,
      },
    ];

    await Lead.create(leads);
    console.log(`[Seeder] Seeded ${leads.length} leads successfully!`);

    console.log('[Seeder] Database seeding completed successfully.');
    await mongoose.connection.close();
    console.log('[Seeder] Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seeder Error] Failed to seed database: ${(error as Error).message}`);
    process.exit(1);
  }
};

seedData();
