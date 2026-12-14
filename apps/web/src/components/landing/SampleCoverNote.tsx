"use client";

import CoverNote, { type CoverNoteData } from "@/components/covernote/CoverNote";

// Illustrative passenger cover note for the homepage. All values are sample
// data; the watermark and caption make that explicit.
const sample: CoverNoteData = {
    coverNoteNo: "20718-40391-55206",
    bookingRef: "901736204518",
    issuedAt: "2026-12-14T06:00:00",
    status: "Valid",
    operator: "Sample Coach Services Ltd",
    insurer: "Sample General Insurance Co. Ltd",
    journeys: [{ origin: "Dar es Salaam", destination: "Arusha", departure: "2026-12-14T06:30:00", vehicle: "T 482 DKL", classOfService: "Luxury" }],
    passengers: [{ name: "Amina J. Mushi", seat: "14B", nationality: "Tanzanian" }],
};

export default function SampleCoverNote() {
    return (
        <figure className="mx-auto w-full min-w-0 max-w-md">
            <CoverNote data={sample} sample />
            <figcaption className="mt-3 text-center text-xs text-slate-500">
                Sample cover note for illustration. Benefits and limits are set by each insurer&apos;s policy.
            </figcaption>
        </figure>
    );
}
