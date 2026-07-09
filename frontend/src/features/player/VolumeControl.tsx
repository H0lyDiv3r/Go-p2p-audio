import {SetVolume} from '../../../wailsjs/go/player/Player';

interface VolumeControlProps {
    volume: number;
    onVolumeChange: (volume: number) => void;
}

export function VolumeControl({volume, onVolumeChange}: VolumeControlProps) {
    function handleChange(v: number) {
        onVolumeChange(v);
        SetVolume(v);
    }

    return (
        <div className="flex items-center gap-2.5 w-full">
            <span className="text-[13px] text-[#7a8090] min-w-[50px] text-right">Volume</span>
            <input type="range" min={0} max={100} value={volume}
                   className="volume-slider"
                   onChange={e => handleChange(Number(e.target.value))}/>
            <span className="text-[13px] text-[#9aa0b0] min-w-[28px] tabular-nums">{volume}</span>
        </div>
    );
}
