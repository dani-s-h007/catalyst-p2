import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

window.addEventListener('error', (e) => {
  const root = document.getElementById('root');
  if (root) root.innerHTML = `<div style="color:red; padding:20px; font-family:monospace;"><h3>Runtime Error:</h3><pre>${e.error?.message || e.message}</pre><pre>${e.error?.stack}</pre></div>`;
});

window.addEventListener('unhandledrejection', (e) => {
  const root = document.getElementById('root');
  if (root) root.innerHTML = `<div style="color:red; padding:20px; font-family:monospace;"><h3>Promise Error:</h3><pre>${e.reason?.message || e.reason}</pre><pre>${e.reason?.stack}</pre></div>`;
});
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { store } from './store'
import './index.css'
import App from './App.tsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  </StrictMode>,
)
