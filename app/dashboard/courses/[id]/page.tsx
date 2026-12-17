"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, FileText, PlayCircle, Radio } from "lucide-react";
import { Badge, Card, PageHeader } from "@/components/dashboard/ui";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { batches, lessons } from "@/lib/mock/data";
import { getChapter, getCourse, getTeacher } from "@/lib/mock/queries";
import type { Lesson } from "@/lib/types";

const kindIcon = { video: PlayCircle, pdf: FileText, live: Radio };
const kindLabel = { video: "ভিডিও", pdf: "PDF নোট", live: "লাইভ ক্লাস" };

export default function CoursePlayer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const batch = batches.find((b) => b.id === id);
  const list = lessons.filter((l) => l.batchId === id);
  const [current, setCurrent] = useState<Lesson | undefined>(
    () => list.find((l) => l.kind === "video" && !l.completed) ?? list[0],
  );
  if (!batch || !current) notFound();
  const course = getCourse(batch.courseId);
  const teacher = getTeacher(batch.teacherId);

  // group by chapter, keeping lesson order
  const groups = new Map<string, Lesson[]>();
  for (const l of list) groups.set(l.chapterId, [...(groups.get(l.chapterId) ?? []), l]);
  const done = list.filter((l) => l.completed).length;

  return (
    <>
      <PageHeader
        title={course.title}
        subtitle={`${batch.name} · ${teacher.name}`}
        back={{ href: "/dashboard/courses", label: "আমার কোর্স" }}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-slate-900 text-center text-white">
            {current.kind === "live" ? (
              <div className="p-6">
                <Radio className="mx-auto h-12 w-12 text-red-400" />
                <p className="mt-3 text-lg font-semibold">লাইভ ক্লাস: {fmtDateTime(current.startsAt!)}</p>
                <a
                  href={current.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block rounded-lg bg-red-600 px-5 py-2.5 font-medium hover:bg-red-700"
                >
                  ক্লাসে যোগ দাও
                </a>
              </div>
            ) : current.kind === "pdf" ? (
              <div className="p-6">
                <FileText className="mx-auto h-12 w-12 text-blue-300" />
                <p className="mt-3 text-lg font-semibold">{current.title}</p>
                <button className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 font-medium hover:bg-blue-700">PDF খোলো</button>
              </div>
            ) : current.url ? (
              <iframe src={current.url} className="h-full w-full" allowFullScreen title={current.title} />
            ) : (
              <div className="p-6">
                <PlayCircle className="mx-auto h-16 w-16 text-white/70" />
                <p className="mt-3 text-white/70">ভিডিও এখানে চলবে (YouTube/Bunny link যোগ হলে)</p>
              </div>
            )}
          </div>
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-gray-500">
                  অধ্যায় {bn(getChapter(current.chapterId).number)}: {getChapter(current.chapterId).name}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-gray-900">{current.title}</h2>
              </div>
              <Badge tone="blue">{kindLabel[current.kind]}</Badge>
            </div>
          </Card>
        </div>

        <Card title="ক্লাসের তালিকা" action={<span className="text-sm text-gray-500">{bn(done)}/{bn(list.length)} শেষ</span>}>
          <div className="space-y-5">
            {[...groups.entries()].map(([chapterId, ls]) => {
              const ch = getChapter(chapterId);
              return (
                <div key={chapterId}>
                  <p className="mb-2 text-sm font-semibold text-gray-700">
                    অধ্যায় {bn(ch.number)}: {ch.name}
                  </p>
                  <ul className="space-y-1">
                    {ls.map((l) => {
                      const Icon = l.completed ? CheckCircle2 : kindIcon[l.kind];
                      const active = l.id === current.id;
                      return (
                        <li key={l.id}>
                          <button
                            onClick={() => setCurrent(l)}
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                              active ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            <Icon className={`h-4 w-4 shrink-0 ${l.completed ? "text-green-500" : ""}`} />
                            <span className="flex-1">{l.title}</span>
                            {l.kind === "live" && l.startsAt && <span className="text-xs text-red-500">{relDay(l.startsAt)}</span>}
                            {l.durationMin && l.kind === "video" && (
                              <span className="text-xs text-gray-400">{bn(l.durationMin)} মি.</span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
