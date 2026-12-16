/**
 * Site-wide brand and contact details.
 *
 * Everything the public site shows about the organisation lives here, so it can
 * later be loaded from the admin panel (SiteContent) instead of being hard-coded.
 * Leave a field empty ("" or []) to hide it on the site.
 */
export const site = {
  name: "Aysha's Math World",
  nameBn: "আয়শা'স ম্যাথ ওয়ার্ল্ড",
  tagline: "স্মার্টভাবে শিখুন। দক্ষতা তৈরি করুন। দ্রুত সফল হোন।",
  description:
    "শ্রেণী ৭ থেকে HSC পর্যন্ত গণিতের অনলাইন ক্লাস, হোমওয়ার্ক চেক, MCQ ও সৃজনশীল পরীক্ষা — এক জায়গায়।",
  // TODO(owner): real contact details
  phones: ["(880) 16556-0127"],
  emails: [] as string[],
  address: "",
  social: {
    facebook: "",
    youtube: "",
  },
  // TODO(owner): confirm these numbers
  stats: {
    yearsOfExperience: 16,
    enrolledStudents: "৩৬হাজার+",
  },
};

export type Testimonial = { name: string; role: string; text: string };

/** Real student/parent reviews only. The section is hidden while this is empty. */
export const testimonials: Testimonial[] = [];
