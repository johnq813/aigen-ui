import { useState, useEffect, useRef } from 'react';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';

const statusConfig = {
  connected: { label: 'Online', color: 'bg-green-500', text: 'text-green-700' },
  connecting: { label: 'Connecting...', color: 'bg-yellow-500 animate-pulse', text: 'text-yellow-700' },
  disconnected: { label: 'Offline', color: 'bg-gray-400', text: 'text-gray-500' },
};

function App() {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [messages, setMessages] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const socketRef = useRef<WebSocket | null>(null);

useEffect(() => {
  let isCurrent = true; // Flag to track this specific effect instance
  
  const socket = new WebSocket("ws://127.0.0.1:8000/ws/123");
  socketRef.current = socket;

  socket.onopen = () => {
    // Only update state if this is the active connection
    if (isCurrent) setStatus('connected');
  };

  socket.onclose = (event) => {
    // If it's the active connection, mark as disconnected
    if (isCurrent) setStatus('disconnected');
    console.log("Socket closed:", event.reason);
  };

  socket.onmessage = (event) => {
    if (isCurrent) setMessages((prev) => [...prev, event.data]);
  };

  return () => {
    isCurrent = false; // "Kill" this instance's ability to update state
    socket.close();
  };
}, []);

  //useEffect(() => {
  //  // We only want to run the connection logic if the state is 'connecting'
  //  if (status !== 'connecting') return;

//co//nst socket = new WebSocket("ws://127.0.0.1:8000/ws/123");
  //  //const socket = new WebSocket("ws://localhost:8000/ws/123");
  //  socketRef.current = socket;

  //  // These are asynchronous callbacks - the linter allows setState here!
  //  socket.onopen = () => setStatus('connected');
  //  
  //  socket.onmessage = (event) => {
  //    setMessages((prev) => [...prev, event.data]);
  //  };

  //  socket.onclose = () => {
  //    setStatus('disconnected');
  //    socketRef.current = null;
  //  };

  //  socket.onerror = (e) => {
  //    // We don't need to do much here, onclose will trigger next
  //    console.error("WebSocket connection failed.", e);
  //  };

  //  return () => {
  //    socket.close();
  //  };
  //}, [status]);

  const handleManualConnect = () => {
    setStatus('connecting');
  };

  const sendMessage = () => {
    if (inputValue.trim()) {
      socketRef.current?.send(inputValue);
      setInputValue("");
    }
  };

  const config = statusConfig[status];

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
    <h1>FastAPI + Vite Chat</h1>

    {/* Status Label Wrapper */}
    <div className={
      `flex items-center gap-2 px-3 py-1 rounded-full border ${config.text} bg-opacity-10`
    } 
    style={{ borderColor: 'currentColor' }}>

      <span className={`h-2 w-2 rounded-full ${config.color}`} />

      <span className="text-sm font-medium uppercase tracking-wider">
      {config.label}
      </span>
    </div>

    {status === 'disconnected' && (
      <div className="mt-4 p-4 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
      <p className="text-gray-500 mb-2">You are currently offline.</p>
      <button onClick={() => setStatus('connecting')}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
      >
      Initialize Connection
      </button>
      </div>
    )}

      {status === 'disconnected' && (
        <button onClick={handleManualConnect}>Reconnect</button>
      )}

      <div style={{ border: '1px solid #ccc', height: '300px', overflowY: 'scroll', marginBottom: '10px' }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ padding: '5px' }}>{msg}</div>
        ))}
      </div>
      <input 
        value={inputValue} 
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default App;
