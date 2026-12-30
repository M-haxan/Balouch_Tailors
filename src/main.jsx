import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './i18n/i18n'
import { BrowserRouter } from 'react-router-dom'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastContainer, toast } from 'react-toastify'
import { isUrdu, loadUrdu, tr } from './i18n/translate'
import 'react-toastify/dist/ReactToastify.css'

// Toast messages are shown in the selected language
for (const kind of ['success', 'error', 'info', 'warning', 'warn']) {
  const show = toast[kind]
  toast[kind] = (message, options) => show(tr(message), options)
}

const queryClient = new QueryClient({
  // After any save, everything read before it counts as old and is asked again when it is next shown
  mutationCache: new MutationCache({
    onSuccess: () => { queryClient.invalidateQueries({ refetchType: 'none' }) },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30 * 1000, // going back to a page within 30 seconds does not load it again
    },
  },
})

// After an update of the website, a tab that was open before asks for files that no longer exist: open it again, once
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('bt_reloaded')) || 0
  if (Date.now() - last < 60 * 1000) return
  sessionStorage.setItem('bt_reloaded', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

const start = () => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <ToastContainer
          position="bottom-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)

// Without the Urdu words the page still opens, in English
if (isUrdu()) loadUrdu().catch(() => {}).then(start)
else start()

