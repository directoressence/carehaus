"use client";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

export type CalEvent = { title: string; start: string; backgroundColor: string; borderColor: string };

export default function ScheduleCalendar({ events }: { events: CalEvent[] }) {
  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView="timeGridWeek"
      headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek" }}
      slotMinTime="08:00:00" slotMaxTime="18:00:00" allDaySlot={false}
      height={460} firstDay={1} events={events} nowIndicator
    />
  );
}
