import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// Performance monitoring
if (typeof window !== 'undefined') {
  // Report Web Vitals
  const reportWebVitals = () => {
    if (window.webVitals) {
      import("web-vitals").then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS(metric => console.log('CLS:', metric.value));
        getFID(metric => console.log('FID:', metric.value));
        getFCP(metric => console.log('FCP:', metric.value));
        getLCP(metric => console.log('LCP:', metric.value));
        getTTFB(metric => console.log('TTFB:', metric.value));
      });
    }
  };

  // Only report in production
  if (import.meta.env.PROD) {
    reportWebVitals();
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);