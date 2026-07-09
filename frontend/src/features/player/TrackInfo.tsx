interface TrackInfoProps {
    title: string;
    artist: string;
}

export function TrackInfo({title, artist}: TrackInfoProps) {
    return (
        <div className="text-center min-h-[60px]">
            <div className="text-lg font-semibold text-[#e8e8e8] mb-1 truncate max-w-[400px]">{title}</div>
            <div className="text-sm text-[#9aa0b0]">{artist}</div>
        </div>
    );
}
