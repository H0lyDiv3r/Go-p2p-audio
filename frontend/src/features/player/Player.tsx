import {useState, useEffect, useRef} from 'react';
import {
    LoadMusic,
    TogglePlay,
    ToggleMute,
    GetMetadata,
    SetPosition,
    SetSpeed,
} from '../../../wailsjs/go/player/Player';
import {EventsOn, EventsOff, OnFileDrop} from '../../../wailsjs/runtime/runtime';
import {SPEED_PRESETS} from './utils';
import {TrackInfo} from './TrackInfo';
import {ProgressBar} from './ProgressBar';
import {Controls} from './Controls';
import {VolumeControl} from './VolumeControl';
import {SpeedControl} from './SpeedControl';
import {FileInput} from './FileInput';

interface PlayerProps {
    onFileLoad: (path: string) => void;
}

export function Player({onFileLoad}: PlayerProps) {
    const [paused, setPaused] = useState(true);
    const [position, setPos] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVol] = useState(100);
    const [muted, setMuted] = useState(false);
    const [speed, setSpd] = useState(1);
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [currentFile, setCurrentFile] = useState('');
    const lastTickRef = useRef<number>(Date.now());

    useEffect(() => {
        if (paused) return;
        const id = setInterval(() => {
            const now = Date.now();
            const delta = ((now - lastTickRef.current) / 1000) * speed;
            lastTickRef.current = now;
            setPos(prev => prev + delta);
        }, 250);
        return () => clearInterval(id);
    }, [paused, speed]);

    useEffect(() => {
        EventsOn('MPV:FILE_LOADED', async () => {
            try {
                const meta = await GetMetadata();
                const md = meta.data?.metadata;
                if (md) {
                    setTitle(md.title || '');
                    setArtist(md.artist || '');
                    if (md.duration !== null && md.duration !== undefined) {
                        setDuration(Number(md.duration));
                    }
                }
            } catch (_) {}
        });

        EventsOn('MPV:END', (data: any) => {
            if (data?.reason === 'eof') {
                setPos(0);
                setPaused(true);
            }
        });

        return () => {
            EventsOff('MPV:FILE_LOADED');
            EventsOff('MPV:END');
        };
    }, []);

    useEffect(() => {
        OnFileDrop((_x: number, _y: number, paths: string[]) => {
            if (paths.length > 0) {
                handleLoadFile(paths[0]);
            }
        }, true);
    }, []);

    function handleLoadFile(path: string) {
        setCurrentFile(path);
        onFileLoad(path);
        setPos(0);
        setDuration(0);
        setPaused(false);
        lastTickRef.current = Date.now();
        LoadMusic(path, false);
    }

    async function handleTogglePlay() {
        try {
            const r = await TogglePlay();
            const d = r.data;
            setPaused(d.paused);
            setPos(d.position);
            lastTickRef.current = Date.now();
        } catch (_) {}
    }

    async function handleToggleMute() {
        try {
            const r = await ToggleMute();
            setMuted(r.data.muted);
        } catch (_) {}
    }

    function handleVolumeChange(v: number) {
        setVol(v);
    }

    function handleSpeedChange(s: number) {
        setSpd(s);
        SetSpeed(s);
    }

    function handleSeek(pos: number) {
        setPos(pos);
        lastTickRef.current = Date.now();
        SetPosition(pos);
    }

    const displayTitle = title || currentFile.split('/').pop()?.split('\\').pop() || 'No track';
    const displayArtist = artist || 'Unknown artist';

    return (
        <>
            <TrackInfo title={displayTitle} artist={displayArtist}/>
            <ProgressBar position={position} duration={duration} onSeek={handleSeek}/>
            <Controls
                paused={paused} muted={muted}
                onTogglePlay={handleTogglePlay} onToggleMute={handleToggleMute}
            />
            <VolumeControl volume={volume} onVolumeChange={handleVolumeChange}/>
            <SpeedControl speed={speed} presets={SPEED_PRESETS} onSpeedChange={handleSpeedChange}/>
            <FileInput onLoad={handleLoadFile}/>
        </>
    );
}
