interface SpeedControlProps {
    speed: number;
    presets: number[];
    onSpeedChange: (speed: number) => void;
}

export function SpeedControl({speed, presets, onSpeedChange}: SpeedControlProps) {
    return (
        <div className="flex items-center gap-2.5 w-full">
            <span className="text-[13px] text-[#7a8090] min-w-[50px] text-right">Speed</span>
            {presets.map(s => (
                <button key={s}
                        className={`text-xs py-1 px-2.5 rounded border bg-transparent cursor-pointer transition-all duration-150 ${
                            speed === s
                                ? 'border-accent text-accent bg-accent/10'
                                : 'border-white/[0.12] text-[#9aa0b0] hover:border-white/25 hover:text-[#d0d0d0]'
                        }`}
                        onClick={() => onSpeedChange(s)}>
                    {s}x
                </button>
            ))}
        </div>
    );
}
