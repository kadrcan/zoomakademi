"use server";

import { prisma } from "../lib/db";
import { revalidatePath } from "next/cache";

// 1. Submit Application
export async function createApplication(data: {
  applicantName: string;
  email: string;
  phone: string;
  type: string;
  notes: string;
}) {
  const { applicantName, email, phone, type, notes } = data;

  if (!applicantName || !email || !phone || !type) {
    return { success: false, error: "Lütfen gerekli tüm alanları doldurun." };
  }

  try {
    const newApp = await prisma.application.create({
      data: {
        applicantName,
        email,
        phone,
        type,
        notes: notes || "",
      },
    });
    revalidatePath("/admin");
    return { success: true, id: newApp.id };
  } catch (error: any) {
    console.error("Error creating application:", error);
    return { success: false, error: "Sunucu hatası oluştu, lütfen daha sonra tekrar deneyin." };
  }
}

// 2. Booking a Ticket (Simulated checkout handler)
export async function bookTicket(data: {
  showId: string;
  customerName: string;
  customerEmail: string;
  seatNumbers: string;
  totalPrice: number;
}) {
  const { showId, customerName, customerEmail, seatNumbers, totalPrice } = data;

  if (!showId || !customerName || !customerEmail || !seatNumbers) {
    return { success: false, error: "Eksik bilgi girdiniz." };
  }

  try {
    // 1. Validate that the selected seats are still available
    const show = await prisma.show.findUnique({
      where: { id: showId },
      include: { tickets: { where: { isPaid: true } } }
    });

    if (!show) {
      return { success: false, error: "Oyun bulunamadı." };
    }

    // Check if any of the requested seats are already booked
    const bookedSeats = new Set<string>();
    show.tickets.forEach(ticket => {
      ticket.seatNumbers.split(", ").forEach(seat => bookedSeats.add(seat));
    });

    const requestedSeats = seatNumbers.split(", ");
    const isAnySeatTaken = requestedSeats.some(seat => bookedSeats.has(seat));

    if (isAnySeatTaken) {
      return { success: false, error: "Seçtiğiniz koltuklardan bazıları az önce başkası tarafından satın alındı. Lütfen koltuk seçiminizi güncelleyin." };
    }

    // 2. Generate a unique ticket code
    const titleSlug = show.title
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 8);
    const uniqueId = Math.random().toString(36).substring(2, 6).toUpperCase();
    const ticketCode = `ZT-${titleSlug}-${uniqueId}`;

    // 3. Create the ticket
    const ticket = await prisma.ticket.create({
      data: {
        showId,
        customerName,
        customerEmail,
        ticketCode,
        seatNumbers,
        totalPrice,
        isPaid: true, // Simulated successful checkout
      },
    });

    revalidatePath(`/oyunlar/${showId}`);
    revalidatePath("/admin");
    return { success: true, ticketCode, ticketId: ticket.id };
  } catch (error: any) {
    console.error("Error booking ticket:", error);
    return { success: false, error: "Bilet oluşturulurken hata meydana geldi." };
  }
}

// 3. Verify Ticket Code
export async function verifyTicket(ticketCode: string) {
  if (!ticketCode) {
    return { success: false, error: "Bilet kodu girmediniz." };
  }

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { ticketCode },
      include: { show: true }
    });

    if (!ticket) {
      return { success: false, error: "Bilet bulunamadı. Lütfen bilet kodunuzu kontrol edip tekrar deneyin." };
    }

    if (!ticket.isPaid) {
      return { success: false, error: "Bu bilet için ödeme onaylanmamış." };
    }

    return {
      success: true,
      ticket: {
        id: ticket.id,
        ticketCode: ticket.ticketCode,
        customerName: ticket.customerName,
        seatNumbers: ticket.seatNumbers,
        purchasedAt: ticket.purchasedAt,
      },
      show: {
        id: ticket.show.id,
        title: ticket.show.title,
        date: ticket.show.date,
        zoomMeetingLink: ticket.show.zoomMeetingLink,
        status: ticket.show.status
      }
    };
  } catch (error: any) {
    console.error("Error verifying ticket:", error);
    return { success: false, error: "Bilet sorgulanamadı." };
  }
}

// 4. Admin Action: Create Show
export async function createShow(data: {
  title: string;
  description: string;
  date: string;
  durationMinutes: number;
  basePrice: number;
  zoomMeetingLink: string;
  status: string;
  seatingLayout: string;
}) {
  const { title, description, date, durationMinutes, basePrice, zoomMeetingLink, status, seatingLayout } = data;

  if (!title || !description || !date || !durationMinutes || !basePrice || !zoomMeetingLink || !status || !seatingLayout) {
    return { success: false, error: "Tüm alanları doldurmanız gerekmektedir." };
  }

  try {
    const show = await prisma.show.create({
      data: {
        title,
        description,
        date: new Date(date),
        durationMinutes: Number(durationMinutes),
        basePrice: Number(basePrice),
        zoomMeetingLink,
        status,
        posterUrl: "/images/posters/default.jpg", // Default placeholder
        seatingLayout,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/oyunlar");
    revalidatePath("/");
    return { success: true, id: show.id };
  } catch (error: any) {
    console.error("Error creating show:", error);
    return { success: false, error: "Oyun oluşturulurken hata meydana geldi." };
  }
}

// 5. Admin Action: Delete Show
export async function deleteShow(showId: string) {
  try {
    // Note: Due to foreign key constraint, we must delete tickets first!
    await prisma.ticket.deleteMany({ where: { showId } });
    await prisma.show.delete({ where: { id: showId } });

    revalidatePath("/admin");
    revalidatePath("/oyunlar");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting show:", error);
    return { success: false, error: "Oyun silinirken hata oluştu." };
  }
}

// 6. Admin Action: Update Show Status
export async function updateShowStatus(showId: string, newStatus: string) {
  try {
    await prisma.show.update({
      where: { id: showId },
      data: { status: newStatus },
    });

    revalidatePath("/admin");
    revalidatePath("/oyunlar");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    console.error("Error updating show status:", error);
    return { success: false, error: "Oyun durumu güncellenemedi." };
  }
}
