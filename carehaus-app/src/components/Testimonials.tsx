"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const reviews = [
  { p: "Booked a UTI visit at 9am, had treatment by the next morning. No insurance, no waiting room — just sorted.", by: "Maya R.", a: "31" },
  { p: "Everything was private and judgment-free. A real provider, fast, and the price was clear up front.", by: "Daniel K.", a: "44" },
  { p: "Loved that I could choose virtual or come in. Honestly the easiest healthcare I've ever used.", by: "Priya S.", a: "38" },
  { p: "The video visit felt personal and calm. My provider actually listened and followed up after.", by: "Sofia M.", a: "29" },
  { p: "Discreet packaging, no awkwardness, and it just worked. This is how care should feel.", by: "Jordan T.", a: "35" },
];

export default function Testimonials() {
  return (
    <Swiper modules={[Pagination, Autoplay]} spaceBetween={20} slidesPerView={1}
      breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
      pagination={{ clickable: true }} autoplay={{ delay: 4200, disableOnInteraction: false }} className="pb-12">
      {reviews.map((r) => (
        <SwiperSlide key={r.by}>
          <div className="card p-7 h-full">
            <div className="text-[#C8923F] tracking-widest">★★★★★</div>
            <p className="font-serif italic text-lg my-3 text-body">&ldquo;{r.p}&rdquo;</p>
            <div className="font-bold text-ink text-sm">{r.by} <span className="font-medium text-muted">· {r.a}</span></div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
