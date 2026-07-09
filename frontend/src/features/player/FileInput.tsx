import {useState} from 'react';

interface FileInputProps {
    onLoad: (path: string) => void;
}

export function FileInput({onLoad}: FileInputProps) {
    const [path, setPath] = useState('');

    function handleLoad() {
        const p = path.trim();
        if (p) onLoad(p);
    }

    return (
        <div className="flex items-center gap-2.5 w-full">
            <span className="text-[13px] text-[#7a8090] min-w-[50px] text-right">File</span>
            <input type="text"
                   className="flex-1 border border-white/10 rounded bg-white/5 text-[#d0d0d0] text-[13px] py-[7px] px-2.5 outline-none transition-colors duration-150 focus:border-accent placeholder:text-[#5a6070]"
                   placeholder="Drag & drop or paste a file path..."
                   value={path}
                   onChange={e => setPath(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && handleLoad()}/>
            <button className="rounded bg-accent text-background text-[13px] font-semibold py-[7px] px-4 cursor-pointer transition-colors duration-150 hover:bg-accent-hover"
                    onClick={handleLoad}>Load</button>
        </div>
    );
}
