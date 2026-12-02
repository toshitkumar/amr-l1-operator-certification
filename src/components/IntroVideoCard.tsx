import React, { useState } from 'react';
import { ExternalLink, PlayCircle, Video } from 'lucide-react';

const GREYORANGE_VIDEOS = [
  {
    id: 'VjlxBnShVMY',
    title: 'GreyOrange Ranger™ GTP – Goods-to-Person AMR Overview',
    duration: '2:59',
    note: 'Official GreyOrange Channel · Recommended Course Intro Video',
  },
  {
    id: '2X-4lSv2Kps',
    title: 'GreyOrange Ranger™ TTP – Tote-to-Person Warehouse Automation',
    duration: '1:50',
    note: 'Official GreyOrange Channel · Tote Handling Workflow',
  },
  {
    id: '3TRjOVSQac8',
    title: 'GreyOrange Ranger™ IL – Intralogistics AMRs in Action',
    duration: '3:30',
    note: 'Official GreyOrange Channel · Warehouse Intralogistics',
  },
];

export const IntroVideoCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [selected, setSelected] = useState(GREYORANGE_VIDEOS[0]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="bg-[#141923] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#F26522]">
        <div className="flex items-center gap-2.5">
          <Video className="w-5 h-5 text-[#F26522]" />
          <div>
            <h3 className="font-bold text-sm">{selected.title}</h3>
            <p className="text-[11px] text-slate-400">{selected.note} · Duration {selected.duration}</p>
          </div>
        </div>
        <a
          href={`https://www.youtube.com/watch?v=${selected.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-[#F26522] hover:underline flex items-center gap-1"
        >
          Watch on YouTube <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-3'} gap-0`}>
        <div className={`${compact ? '' : 'lg:col-span-2'} bg-black aspect-video`}>
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${selected.id}?rel=0`}
            title={selected.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {!compact && (
          <div className="p-4 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Official GreyOrange Video Playlist
              </div>
              <div className="space-y-2">
                {GREYORANGE_VIDEOS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelected(v)}
                    className={`w-full text-left p-3 rounded-lg border transition flex items-start gap-2.5 ${
                      selected.id === v.id
                        ? 'bg-[#FFF3EC] border-[#F26522] text-slate-900'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <PlayCircle className={`w-4 h-4 mt-0.5 shrink-0 ${selected.id === v.id ? 'text-[#F26522]' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-xs font-bold leading-snug">{v.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{v.duration}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-slate-200">
              Source: Official GreyOrange (@GoGreyOrange) product overview videos. Embedded for industrial training reference.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
