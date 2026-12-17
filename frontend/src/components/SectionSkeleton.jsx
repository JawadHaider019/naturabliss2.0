import React from "react";

export const ProductCarouselSkeleton = () => (
  <div className="my-12 md:my-14 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8" aria-hidden="true">
    <div className="flex items-center justify-between pb-3 mb-5">
      <div className="h-7 w-48 sm:w-64 rounded-lg bg-[#E8EFE2] animate-pulse" />
      <div className="h-4 w-16 rounded bg-[#E8EFE2] animate-pulse" />
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`rounded-xl border border-[#E8EFE2] bg-white overflow-hidden ${
            i === 2 ? "hidden sm:block" : i === 3 ? "hidden lg:block" : ""
          }`}
        >
          <div className="w-full aspect-square bg-[#F5F8F2] animate-pulse" />
          <div className="p-3 sm:p-4 space-y-2.5">
            <div className="h-4 w-3/4 rounded bg-[#E8EFE2] animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-[#F5F8F2] animate-pulse" />
            <div className="h-5 w-1/3 rounded bg-[#E8EFE2] animate-pulse" />
            <div className="flex gap-2 pt-1">
              <div className="h-8 sm:h-9 w-20 rounded-lg bg-[#F5F8F2] animate-pulse" />
              <div className="h-8 sm:h-9 flex-1 rounded-lg bg-[#E8EFE2] animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const PromoBannerSkeleton = () => (
  <div className="my-12 md:my-16 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6" aria-hidden="true">
    <div className="w-full h-[220px] sm:h-[320px] rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] animate-pulse" />
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="rounded-xl border border-[#E8EFE2] bg-white overflow-hidden">
          <div className="w-full aspect-square bg-[#F5F8F2] animate-pulse" />
          <div className="p-3 space-y-2">
            <div className="h-4 w-3/4 rounded bg-[#E8EFE2] animate-pulse" />
            <div className="h-4 w-1/2 rounded bg-[#F5F8F2] animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const FaqSkeleton = () => (
  <div className="my-12 md:my-16 max-w-4xl mx-auto px-4 sm:px-6" aria-hidden="true">
    <div className="h-7 w-56 mx-auto rounded-lg bg-[#E8EFE2] animate-pulse mb-8" />
    <div className="space-y-3">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="h-14 rounded-xl bg-[#F5F8F2] border border-[#E8EFE2] animate-pulse" />
      ))}
    </div>
  </div>
);

export const TestimonialSkeleton = () => (
  <section className="my-14 py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white" aria-hidden="true">
    <div className="max-w-[1440px] mx-auto">
      <div className="text-center mb-8 sm:mb-10 space-y-2">
        <div className="h-7 w-64 mx-auto rounded-lg bg-[#E8EFE2] animate-pulse" />
        <div className="h-4 w-80 max-w-full mx-auto rounded bg-[#F5F8F2] animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] p-6 space-y-3 ${
              i === 1 ? "hidden sm:block" : i === 2 ? "hidden lg:block" : ""
            }`}
          >
            <div className="h-4 w-24 rounded bg-[#E8EFE2] animate-pulse" />
            <div className="h-4 w-full rounded bg-[#E8EFE2] animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-[#E8EFE2] animate-pulse" />
            <div className="h-4 w-1/3 rounded bg-[#E8EFE2] animate-pulse pt-2" />
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const PolicySkeleton = () => (
  <div className="my-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8" aria-hidden="true">
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] p-6 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#E8EFE2] animate-pulse" />
          <div className="h-4 w-36 rounded bg-[#E8EFE2] animate-pulse" />
          <div className="h-3 w-48 rounded bg-[#E8EFE2] animate-pulse" />
        </div>
      ))}
    </div>
  </div>
);
