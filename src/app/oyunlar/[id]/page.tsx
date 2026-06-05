import React from "react";
import { prisma } from "../../../lib/db";
import { notFound } from "next/navigation";
import BookingClient from "./BookingClient";

export const revalidate = 0; // Disable caching

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ShowDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const show = await prisma.show.findUnique({
    where: { id: resolvedParams.id },
    include: {
      tickets: {
        where: { isPaid: true }
      }
    }
  });

  if (!show) {
    notFound();
  }

  // Extract all occupied seats into an array
  const occupiedSeats: string[] = [];
  show.tickets.forEach((ticket) => {
    ticket.seatNumbers.split(", ").forEach((seat) => {
      if (seat.trim()) occupiedSeats.push(seat.trim());
    });
  });

  return (
    <BookingClient 
      show={{
        id: show.id,
        title: show.title,
        description: show.description,
        posterUrl: show.posterUrl,
        date: show.date.toISOString(),
        durationMinutes: show.durationMinutes,
        basePrice: show.basePrice,
        status: show.status,
        seatingLayout: show.seatingLayout
      }} 
      occupiedSeats={occupiedSeats} 
    />
  );
}
