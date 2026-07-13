import {useState} from 'react';
import {Host, Join, SendMessage, SendAudio} from '../../../wailsjs/go/stream/Stream';

interface StreamPanelProps {
    fileToSend?: string;
}

export function StreamPanel({fileToSend}: StreamPanelProps) {
    const [address, setAddress] = useState('');

    function handleHost() {
        Host();
    }

    function handleJoin() {
        const addr = address.trim();
        if (!addr) return;
        Join(addr);
    }

    function handleSendAudio() {
        if (fileToSend) {
            SendAudio(fileToSend);
        }
    }

    return (
        <div className="flex flex-col gap-2.5">
            <span className="text-[13px] text-[#7a8090] text-center">Stream</span>
            <input type="text"
                   className="w-[280px] border border-white/10 rounded bg-white/5 text-[#d0d0d0] text-[13px] py-[7px] px-2.5 outline-none transition-colors duration-150 focus:border-accent placeholder:text-[#5a6070]"
                   placeholder="Peer address..."
                   value={address}
                   onChange={e => setAddress(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && handleJoin()}/>
            <div className="flex gap-2">
                <button onClick={handleHost}
                        className="flex-1 rounded bg-accent text-background text-[13px] font-semibold py-[7px] px-4 cursor-pointer transition-colors duration-150 hover:bg-accent-hover">Host</button>
                <button onClick={handleJoin}
                        className="flex-1 rounded bg-accent text-background text-[13px] font-semibold py-[7px] px-4 cursor-pointer transition-colors duration-150 hover:bg-accent-hover">Join</button>
            </div>
            <button onClick={SendMessage}
                    className="rounded bg-accent text-background text-[13px] font-semibold py-[7px] px-4 cursor-pointer transition-colors duration-150 hover:bg-accent-hover">Send</button>
            <button onClick={handleSendAudio}
                    className="rounded bg-accent text-background text-[13px] font-semibold py-[7px] px-4 cursor-pointer transition-colors duration-150 hover:bg-accent-hover">
                Send Audio {fileToSend ? '📁' : '🚫'}
            </button>
        </div>
    );
}
