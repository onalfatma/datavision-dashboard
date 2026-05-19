import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'

// React uygulamasının başlangıç dosyasıdır.
// App componenti burada HTML içindeki root alanına bağlanır.
// HelmetProvider, sayfalarda kullanılan title ve meta açıklamalarının yönetilmesini sağlar.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)