import { PrismaClient, SourceType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { detectConflictsForRoom } from '../src/services/conflictService';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@hotelsync.app';
const DEMO_PASSWORD = 'demo12345';

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: { email: DEMO_EMAIL, passwordHash, name: 'Demo Host' },
  });

  // Reset demo content for a clean, predictable seed.
  await prisma.hotel.deleteMany({ where: { userId: user.id } });

  const hotel = await prisma.hotel.create({
    data: { userId: user.id, name: 'Seaside Boutique Hotel', location: 'Lisbon, Portugal' },
  });

  const room101 = await prisma.room.create({
    data: { hotelId: hotel.id, name: 'Room 101 — Ocean View', type: 'Double' },
  });
  const room102 = await prisma.room.create({
    data: { hotelId: hotel.id, name: 'Room 102 — Garden Suite', type: 'Suite' },
  });

  await prisma.calendarSource.createMany({
    data: [
      {
        roomId: room101.id,
        type: SourceType.AIRBNB,
        icalUrl: 'https://www.airbnb.com/calendar/ical/EXAMPLE-101.ics',
      },
      {
        roomId: room101.id,
        type: SourceType.BOOKING,
        icalUrl: 'https://admin.booking.com/hotel/ical/EXAMPLE-101.ics',
      },
      {
        roomId: room102.id,
        type: SourceType.AIRBNB,
        icalUrl: 'https://www.airbnb.com/calendar/ical/EXAMPLE-102.ics',
      },
    ],
  });

  // Bookings — Room 101 has a deliberate overlap (Airbnb vs Booking.com).
  await prisma.bookingEvent.createMany({
    data: [
      {
        roomId: room101.id,
        source: SourceType.AIRBNB,
        externalId: 'demo-airbnb-101-a',
        startDate: daysFromNow(3),
        endDate: daysFromNow(7),
        title: 'Reservation - Alice Martin',
        guestName: 'Alice Martin',
      },
      {
        roomId: room101.id,
        source: SourceType.BOOKING,
        externalId: 'demo-booking-101-a',
        startDate: daysFromNow(5), // overlaps the Airbnb stay above
        endDate: daysFromNow(9),
        title: 'Reservation - Bruno Costa',
        guestName: 'Bruno Costa',
      },
      {
        roomId: room102.id,
        source: SourceType.AIRBNB,
        externalId: 'demo-airbnb-102-a',
        startDate: daysFromNow(2),
        endDate: daysFromNow(4),
        title: 'Reservation - Chen Wei',
        guestName: 'Chen Wei',
      },
    ],
  });

  const c1 = await detectConflictsForRoom(room101.id);
  const c2 = await detectConflictsForRoom(room102.id);

  // eslint-disable-next-line no-console
  console.log(
    `✅ Seed complete.\n` +
      `   Login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}\n` +
      `   Hotel: ${hotel.name} (2 rooms, 3 sources)\n` +
      `   Conflicts detected — room101: ${c1}, room102: ${c2}`,
  );
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
