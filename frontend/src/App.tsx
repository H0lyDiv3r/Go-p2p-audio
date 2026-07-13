import {useState} from 'react';
import {Player} from './features/player';
import {StreamPanel} from './features/stream';

function App() {
    const [currentFile, setCurrentFile] = useState('');

    return (
        <div id="player" className="flex items-start justify-center gap-8 pt-10 px-8 pb-6 min-h-screen box-border select-none">
            <div className="flex flex-col items-center gap-5 max-w-[540px] flex-1">
                <Player onFileLoad={setCurrentFile}/>
            </div>
            <div className="pt-12">
                <StreamPanel fileToSend={currentFile}/>
            </div>
        </div>
    );
}

export default App;
