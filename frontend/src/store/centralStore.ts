import { create } from 'zustand'

type ConnectionStatus = {
  connected: boolean,
  isHost: boolean
}

type CentralStore = {
  connectionStatus: ConnectionStatus
  setConnectionStatus: (stats:ConnectionStatus)=>void
}


export const useCentralStore = create<CentralStore>((set) => ({

  connectionStatus: {
    connected: false,
    isHost: false
  },
  setConnectionStatus: (status: ConnectionStatus) => set((state) => {
    return {...state,connectionStatus:status}
  })

}))
