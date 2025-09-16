import { useState } from 'react';
import { Sandpack } from '@codesandbox/sandpack-react';
import './App.css';

function App() {
  const [view, setView] = useState('chat'); // 'chat' or 'settings'
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! How can I help you today?' }
  ]);
  const [input, setInput] = useState('');

  const handleSendMessage = async () => {
    if (input.trim()) {
      const newMessages = [...messages, { role: 'user', content: input.trim() }];
      setMessages(newMessages);
      setInput('');

      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: newMessages,
          model: 'codellama', // TODO: Make this configurable
          apiKey: localStorage.getItem('seron-api-key'),
        }),
      });

      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantResponse = '';
        setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

        const read = async () => {
          const { done, value } = await reader.read();
          if (done) {
            return;
          }
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              try {
                const parsed = JSON.parse(data);
                assistantResponse += parsed;
                setMessages(prev => {
                  const lastMessage = prev[prev.length - 1];
                  if (lastMessage.role === 'assistant') {
                    return [...prev.slice(0, -1), { ...lastMessage, content: assistantResponse }];
                  }
                  return [...prev, { role: 'assistant', content: assistantResponse }];
                });
              } catch (e) {
                // Ignore invalid JSON
              }
            }
          }
          read();
        };
        read();
      }
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Seron AI Chat</h1>
        <button onClick={() => setView(view === 'chat' ? 'settings' : 'chat')}>
          {view === 'chat' ? 'Settings' : 'Chat'}
        </button>
      </header>
      {view === 'chat' ? (
        <div className="chat-container">
          <div className="message-list">
            {messages.map((msg, index) => {
              const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/;
              const match = msg.content.match(codeBlockRegex);

              if (match) {
                const language = match[1] || 'javascript';
                const code = match[2];
                const nonCodeContent = msg.content.replace(codeBlockRegex, '').trim();
                return (
                  <div key={index} className={`message ${msg.role}`}>
                    {nonCodeContent && <p>{nonCodeContent}</p>}
                    <Sandpack
                      template="static"
                      files={{
                        [`index.${language}`]: code,
                      }}
                      options={{ readOnly: true, editorHeight: 'auto' }}
                    />
                  </div>
                );
              }

              return (
                <div key={index} className={`message ${msg.role}`}>
                  <p>{msg.content}</p>
                </div>
              );
            })}
          </div>
          <div className="chat-input">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your message..."
            />
            <button onClick={handleSendMessage}>Send</button>
          </div>
        </div>
      ) : (
        <div className="settings-container">
          <h2>Settings</h2>
          <div>
            <label>API Key:</label>
            <input
              type="text"
              defaultValue={localStorage.getItem('seron-api-key') || ''}
              onChange={(e) => localStorage.setItem('seron-api-key', e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
