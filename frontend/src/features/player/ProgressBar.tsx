import {useState} from 'react';
import {fmtTime} from './utils';

interface ProgressBarProps {
    position: number;
    duration: number;
    onSeek: (position: number) => void;
}

export function ProgressBar({position, duration, onSeek}: ProgressBarProps) {
    const [seeking, setSeeking] = useState(false);
    const [seekPos, setSeekPos] = useState(0);

    const displayPos = seeking ? seekPos : position;
    const progressPct = duration > 0 ? (displayPos / duration) * 100 : 0;

    function calcPct(e: React.MouseEvent<HTMLDivElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    }

    function handleDown(e: React.MouseEvent<HTMLDivElement>) {
        setSeeking(true);
        const pos = calcPct(e) * duration;
        setSeekPos(pos);
    }

    function handleMove(e: React.MouseEvent<HTMLDivElement>) {
        if (!seeking) return;
        setSeekPos(calcPct(e) * duration);
    }

    function handleUp() {
        if (seeking) {
            onSeek(seekPos);
            setSeeking(false);
        }
    }

    return (
        <div className="group w-full cursor-pointer py-1.5"
             onMouseDown={handleDown}
             onMouseMove={handleMove}
             onMouseUp={handleUp}
             onMouseLeave={handleUp}>
            <div className="h-[5px] group-hover:h-[7px] bg-white/[0.12] rounded-sm relative transition-[height] duration-100">
                <div className="h-full bg-accent rounded-sm transition-[width] duration-100 ease-linear"
                     style={{width: `${progressPct}%`}}/>
                <div className="absolute top-1/2 w-3 h-3 bg-accent rounded-full -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150"
                     style={{left: `${progressPct}%`}}/>
            </div>
            <div className="flex justify-between mt-1 text-xs text-[#7a8090] tabular-nums">
                <span>{fmtTime(displayPos)}</span>
                <span>{fmtTime(duration)}</span>
            </div>
        </div>
    );
}
