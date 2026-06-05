import React from "react";
import { prisma } from "../../lib/db";
import AdminClient from "./AdminClient";

export const revalidate = 0; // Disable cache

export default async function AdminPage() {
  // Fetch all data needed for dashboard
  const shows = await prisma.show.findMany({
    orderBy: { date: "desc" }
  });

  const applications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" }
  });

  const tickets = await prisma.ticket.findMany({
    orderBy: { purchasedAt: "desc" },
    include: {
      show: true
    }
  });

  // Map Date objects to string for safety across network boundary
  const formattedShows = shows.map((show) => ({
    id: show.id,
    title: show.title,
    description: show.description,
    posterUrl: show.posterUrl,
    date: show.date.toISOString(),
    durationMinutes: show.durationMinutes,
    basePrice: show.basePrice,
    zoomMeetingLink: show.zoomMeetingLink,
    status: show.status,
    seatingLayout: show.seatingLayout
  }));

  const formattedApplications = applications.map((app) => ({
    id: app.id,
    applicantName: app.applicantName,
    email: app.email,
    phone: app.phone,
    type: app.type,
    notes: app.notes,
    createdAt: app.createdAt.toISOString()
  }));

  const formattedTickets = tickets.map((ticket) => ({
    id: ticket.id,
    ticketCode: ticket.ticketCode,
    customerName: ticket.customerName,
    customerEmail: ticket.customerEmail,
    seatNumbers: ticket.seatNumbers,
    totalPrice: ticket.totalPrice,
    purchasedAt: ticket.purchasedAt.toISOString(),
    showTitle: ticket.show.title
  }));

  return (
    <AdminClient 
      initialShows={formattedShows}
      initialApplications={formattedApplications}
      initialTickets={formattedTickets}
    />
  );
}
