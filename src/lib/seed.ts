import { prisma } from "./db";

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.ticket.deleteMany({});
  await prisma.application.deleteMany({});
  await prisma.teamMember.deleteMany({});
  await prisma.show.deleteMany({});

  // Seed Shows
  const show1 = await prisma.show.create({
    data: {
      title: "Dijital Hamlet",
      description: "Shakespeare'in ölümsüz eseri Hamlet, siber-punk bir estetik ve Zoom platformunun getirdiği dijital olanaklarla yeniden yorumlanıyor. Canlı kameralar, yapay zeka arka planları ve seyirci katılımıyla interaktif bir trajedi deneyimi.",
      posterUrl: "/images/posters/hamlet.jpg",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // 3 days from now
      durationMinutes: 90,
      basePrice: 120.00,
      zoomMeetingLink: "https://zoom.us/j/99887766554?pwd=HamletDigitalMeetingLinkMock",
      status: "ACTIVE",
      seatingLayout: JSON.stringify({
        rows: 6,
        cols: 10,
        vipRows: [1, 2], // 1st and 2nd rows are VIP
        blockedSeats: ["A5", "A6", "B5", "B6"] // Blocked for technical setup (director cameras)
      })
    }
  });

  const show2 = await prisma.show.create({
    data: {
      title: "Karanlıkta Komedi (Zoom Edition)",
      description: "Peter Shaffer'ın klasik farsı, dijital dünyanın karanlığında sahneleniyor. Işıklar söndüğünde karakterlerin birbirini göremediği ama seyircinin her şeyi gördüğü bu komedi, evlerinizden canlı olarak izleyebileceğiniz kahkaha dolu bir akşam vaat ediyor.",
      posterUrl: "/images/posters/comedy.jpg",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10), // 10 days from now
      durationMinutes: 75,
      basePrice: 90.00,
      zoomMeetingLink: "https://zoom.us/j/1122334455?pwd=ComedyMeetingLinkMock",
      status: "UPCOMING",
      seatingLayout: JSON.stringify({
        rows: 5,
        cols: 8,
        vipRows: [1],
        blockedSeats: []
      })
    }
  });

  const show3 = await prisma.show.create({
    data: {
      title: "Sanal Dünyada Bir Yaz Gecesi Rüyası",
      description: "Antik Atina'dan günümüz sosyal medya ağlarına uzanan büyülü bir aşk hikayesi. Filtreler, emojiler ve dijital illüzyonlarla bezenmiş, geçmişte büyük beğeni toplayan dijital tiyatro gösterimiz.",
      posterUrl: "/images/posters/midsummer.jpg",
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15), // 15 days ago
      durationMinutes: 80,
      basePrice: 80.00,
      zoomMeetingLink: "https://zoom.us/j/888777666?pwd=MidsummerArchivedMock",
      status: "ARCHIVED",
      seatingLayout: JSON.stringify({
        rows: 6,
        cols: 8,
        vipRows: [1],
        blockedSeats: ["A1", "A8"]
      })
    }
  });

  // Seed Team Members
  const team = [
    {
      name: "Elif Sönmez",
      role: "DIRECTOR",
      bio: "Mimar Sinan Güzel Sanatlar Üniversitesi Tiyatro Bölümü mezunu. Geleneksel sahne sanatlarını dijital teknolojilerle harmanlayan alternatif tiyatro projelerinin öncüsü.",
      imageUrl: "/images/team/elif.jpg"
    },
    {
      name: "Can Yılmaz",
      role: "ACTOR",
      bio: "Hamlet rolünde. 10 yılı aşkın sahne tecrübesine sahip, son 3 yıldır dijital oyunculuk ve uzaktan performans teknikleri üzerine çalışıyor.",
      imageUrl: "/images/team/can.jpg"
    },
    {
      name: "Merve Kaya",
      role: "ACTOR",
      bio: "Ophelia rolünde. Genç oyuncu, dijital tiyatroda bedensel ifade ve ekran önü performansı üzerine eğitimler vermektedir.",
      imageUrl: "/images/team/merve.jpg"
    },
    {
      name: "Burak Demir",
      role: "TECHNICIAN",
      bio: "Ses ve Görüntü Miksaj Şefi. Zoom OBS entegrasyonu, yeşil ekran efektleri ve canlı yayın filtrelerinin teknik sorumlusu.",
      imageUrl: "/images/team/burak.jpg"
    },
    {
      name: "Zeynep Aslan",
      role: "ACADEMY_TEACHER",
      bio: "Dijital Oyunculuk Atölyesi Eğitmeni. Konservatuvar mezunlarına ve amatör tiyatroculara ekran önü oyunculuk teknikleri dersleri vermektedir.",
      imageUrl: "/images/team/zeynep.jpg"
    }
  ];

  for (const member of team) {
    await prisma.teamMember.create({ data: member });
  }

  // Seed some Tickets
  await prisma.ticket.create({
    data: {
      showId: show1.id,
      customerName: "Ahmet Yılmaz",
      customerEmail: "ahmet@gmail.com",
      ticketCode: "ZT-HAMLET-A1",
      seatNumbers: "A1, A2", // VIP seats
      totalPrice: 360.00, // 2 * 120 * 1.5 VIP multiplier
      isPaid: true,
      purchasedAt: new Date()
    }
  });

  await prisma.ticket.create({
    data: {
      showId: show1.id,
      customerName: "Selin Şahin",
      customerEmail: "selin@hotmail.com",
      ticketCode: "ZT-HAMLET-C4",
      seatNumbers: "C4", // Standard seat
      totalPrice: 120.00,
      isPaid: true,
      purchasedAt: new Date()
    }
  });

  // Seed Applications
  await prisma.application.create({
    data: {
      applicantName: "Arda Güler",
      email: "arda@gmail.com",
      phone: "0555 123 4567",
      type: "ACTOR",
      notes: "Merhaba, 3 yıldır amatör tiyatro ile ilgileniyorum. Zoom tiyatrosu projelerinizde oyuncu olarak yer almayı çok isterim."
    }
  });

  await prisma.application.create({
    data: {
      applicantName: "Derya Çelik",
      email: "derya@gmail.com",
      phone: "0532 987 6543",
      type: "CREW",
      notes: "Ses mühendisliği öğrencisiyim. Canlı yayın ses miksajı ve OBS yönetimi konusunda ekibinize yardımcı olmak istiyorum."
    }
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
