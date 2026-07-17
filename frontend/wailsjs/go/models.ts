export namespace mpv {
	
	export class Mpv {
	
	
	    static createFrom(source: any = {}) {
	        return new Mpv(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	
	    }
	}

}

export namespace player {
	
	export class Player {
	
	
	    static createFrom(source: any = {}) {
	        return new Player(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	
	    }
	}
	export class PlayerStatus {
	    paused: any;
	    position: any;
	    duration: any;
	    volume: any;
	    muted: any;
	    speed: any;
	
	    static createFrom(source: any = {}) {
	        return new PlayerStatus(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.paused = source["paused"];
	        this.position = source["position"];
	        this.duration = source["duration"];
	        this.volume = source["volume"];
	        this.muted = source["muted"];
	        this.speed = source["speed"];
	    }
	}
	export class ReturnType {
	    data: any;
	
	    static createFrom(source: any = {}) {
	        return new ReturnType(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.data = source["data"];
	    }
	}

}

export namespace stream {
	
	export class Control {
	    Action: string;
	    Payload: any;
	
	    static createFrom(source: any = {}) {
	        return new Control(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.Action = source["Action"];
	        this.Payload = source["Payload"];
	    }
	}

}

