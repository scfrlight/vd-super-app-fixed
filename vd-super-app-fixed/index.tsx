import React from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import './styles/theme.css';
import App from './App';
import { DeviceModeProvider } from './utils/deviceMode';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <DeviceModeProvider>
        <App />
      </DeviceModeProvider>
    </MotionConfig>
  </React.StrictMode>
);
