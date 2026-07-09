interface ControlsProps {
    paused: boolean;
    muted: boolean;
    onTogglePlay: () => void;
    onToggleMute: () => void;
}

const BTN = 'w-12 h-12 rounded-full bg-white/[0.08] text-[#d0d0d0] text-lg flex items-center justify-center border-0 cursor-pointer transition-all duration-150 hover:bg-white/[0.15] active:scale-[0.93] disabled:opacity-30 disabled:cursor-default disabled:hover:bg-white/[0.08] disabled:active:scale-100';

export function Controls({paused, muted, onTogglePlay, onToggleMute}: ControlsProps) {
    return (
        <div className="flex items-center gap-4">
            <button className={BTN} disabled title="Previous">⏮</button>
            <button className={`${BTN} w-14 h-14 !text-[22px] bg-accent text-background hover:bg-accent-hover`}
                    onClick={onTogglePlay} title={paused ? 'Play' : 'Pause'}>
                {paused ? '▶' : '⏸'}
            </button>
            <button className={BTN} disabled title="Next">⏭</button>
            <button className={BTN} onClick={onToggleMute} title={muted ? 'Unmute' : 'Mute'}>
                {muted ? '🔇' : '🔊'}
            </button>
        </div>
    );
}
